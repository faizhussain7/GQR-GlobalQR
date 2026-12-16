import type { ParsedQRData } from './qrParser'

type Warning = { message: string; severe?: boolean }

export type Level = 'clear' | 'caution' | 'danger'

export type Verdict = { level: Level; summary: string; reasons: string[] }

type PayeeMemory = { knownPayees: string[]; payees: Record<string, string[]> }

const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'ow.ly', 'buff.ly', 'rb.gy', 'cutt.ly', 'shorturl.at', 'tiny.cc']

const BRANDS = ['amazon', 'apple', 'facebook', 'google', 'hdfc', 'icici', 'instagram', 'microsoft', 'netflix', 'paypal', 'paytm', 'phonepe', 'sbi', 'whatsapp']

const SECOND_LEVEL = ['ac', 'co', 'com', 'gov', 'net', 'org']

export const payeeKey = (name: string) => name.trim().replace(/\s+/g, ' ').toLowerCase()

export function checkLink(url: string): Warning[] {
  const match = url.match(/^(https?):\/\/([^/?#\\]*)/i)
  if (!match) return []
  const [, scheme, authority] = match
  const warnings: Warning[] = []

  const hostAndPort = authority.slice(authority.lastIndexOf('@') + 1).toLowerCase()
  const host = hostAndPort.replace(/:\d*$/, '').replace(/\.$/, '')
  const labels = host.split('.')
  const isIp = /^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.startsWith('[')

  if (scheme.toLowerCase() === 'http') warnings.push({ message: 'Not encrypted: others on the network can read or change this page.' })
  if (authority.includes('@')) warnings.push({ message: `The address hides its real site. It actually goes to ${host}.`, severe: true })
  if (isIp) warnings.push({ message: 'Goes to a bare IP address instead of a named website.' })
  if (SHORTENERS.includes(host)) warnings.push({ message: 'Shortened link: you cannot see where it really goes.' })
  if (labels.some((l) => l.startsWith('xn--')) || /[^\x00-\x7f]/.test(host)) {
    warnings.push({ message: 'The name uses special characters that can imitate another site.', severe: true })
  }
  if (/:\d+$/.test(hostAndPort) && !/:(80|443)$/.test(hostAndPort)) warnings.push({ message: 'Uses an unusual port number.' })

  if (!isIp && labels.length > 1) {
    const depth = labels.length > 2 && SECOND_LEVEL.includes(labels[labels.length - 2]) ? 3 : 2
    const owner = labels[labels.length - depth]
    const words = host.split(/[.-]/)
    const brand = BRANDS.find(
      (b) => owner !== b && (words.includes(b) || owner.replace(/0/g, 'o').replace(/1/g, 'l') === b)
    )
    if (brand) {
      warnings.push({
        message: `Looks like it could be imitating "${brand}". The real site name here is ${labels.slice(-depth).join('.')}.`,
        severe: true,
      })
    }
  }

  return warnings
}

const verdict = (summary: string, warnings: Warning[] = []): Verdict => ({
  level: warnings.some((w) => w.severe) ? 'danger' : warnings.length ? 'caution' : 'clear',
  summary,
  reasons: warnings.map((w) => w.message),
})

function assessPayment(data: Record<string, any>, memory: PayeeMemory): Verdict {
  const id = String(data.pa ?? '').toLowerCase()
  const name = String(data.pn ?? '').trim()
  const amount = Number(data.am)
  const validAmount = Boolean(data.am) && Number.isFinite(amount) && amount > 0
  const who = name || id || 'an unknown payee'
  const warnings: Warning[] = []

  const earlier = memory.payees[payeeKey(name)] ?? []
  if (!id) {
    warnings.push({ message: 'There is no UPI ID in this code.', severe: true })
  } else if (name && earlier.length && !earlier.includes(id)) {
    warnings.push({
      message: `You paid ${name} before at ${earlier[0]}. This code uses ${id}. It may have been replaced.`,
      severe: true,
    })
  } else if (!memory.knownPayees.includes(id)) {
    warnings.push({ message: 'First time paying this ID from GlobalQR.' })
  }
  if (!name) warnings.push({ message: 'The code does not say who you are paying.' })
  if (data.am && !validAmount) warnings.push({ message: 'The amount in this code is not valid.' })

  return verdict(validAmount ? `Pays ₹${amount.toFixed(2)} to ${who}` : `Pays ${who}. You choose the amount`, warnings)
}

export function assess({ type, data, raw }: ParsedQRData, memory: PayeeMemory): Verdict {
  switch (type) {
    case 'UPI':
      return assessPayment(data, memory)
    case 'OTP':
      return verdict(`Two-factor setup key${data.issuer ? ` for ${data.issuer}` : ''}`, [
        { message: 'Anyone who has this code can create your sign-in codes. It is not saved to history.' },
      ])
    case 'URL': {
      const host = raw.replace(/^https?:\/\//i, '').split(/[/?#]/)[0]
      return verdict(`Opens ${host.slice(host.lastIndexOf('@') + 1)}`, checkLink(data.url))
    }
    case 'WIFI': {
      const security = String(data.security).toUpperCase()
      const weak = security === 'WEP' || security === 'NOPASS' || security === 'NONE'
      return verdict(
        `Joins the network ${data.ssid || 'with no name'}`,
        weak ? [{ message: 'Weak or no password protection: others nearby may see your traffic.' }] : []
      )
    }
    case 'VCARD':
      return verdict(`Contact card for ${data.name || data.organization || 'someone'}`)
    case 'EMAIL':
      return verdict(`Writes an email to ${data.email}`)
    case 'PHONE':
      return verdict(`Calls ${data.phone}`)
    case 'SMS':
      return verdict(
        `Sends a message to ${data.phone}`,
        String(data.phone).replace(/\D/g, '').length <= 6 ? [{ message: 'Short numbers can charge your phone bill.' }] : []
      )
    case 'GEO':
      return verdict('Shows a place on the map')
    case 'EVENT':
      return verdict(`Calendar event: ${data.title || 'untitled'}`)
    default: {
      if (/^upi:/i.test(raw)) {
        return verdict('A UPI request that is not a simple payment', [
          { message: 'It may set up a repeating or collect payment. Check it carefully.', severe: true },
        ])
      }
      const risky = /^(javascript|data|intent|file):|<script/i.test(raw)
      return verdict('Shows text', risky ? [{ message: 'This is code or an app command. Do not paste it anywhere.' }] : [])
    }
  }
}
