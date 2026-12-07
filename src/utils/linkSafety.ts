const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'ow.ly', 'buff.ly', 'rb.gy', 'cutt.ly', 'shorturl.at', 'tiny.cc']

const BRANDS = ['amazon', 'apple', 'facebook', 'google', 'hdfc', 'icici', 'instagram', 'microsoft', 'netflix', 'paypal', 'paytm', 'phonepe', 'sbi', 'whatsapp']

const SECOND_LEVEL = ['ac', 'co', 'com', 'gov', 'net', 'org']

export function checkLink(url: string): string[] {
  const match = url.match(/^(https?):\/\/([^/?#\\]*)/i)
  if (!match) return []
  const [, scheme, authority] = match
  const warnings: string[] = []

  const hostAndPort = authority.slice(authority.lastIndexOf('@') + 1).toLowerCase()
  const host = hostAndPort.replace(/:\d*$/, '').replace(/\.$/, '')
  const labels = host.split('.')
  const isIp = /^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.startsWith('[')

  if (scheme.toLowerCase() === 'http') warnings.push('Not encrypted: others on the network can read or change this page.')
  if (authority.includes('@')) warnings.push(`The address hides its real site. It actually goes to ${host}.`)
  if (isIp) warnings.push('Goes to a bare IP address instead of a named website.')
  if (SHORTENERS.includes(host)) warnings.push('Shortened link: you cannot see where it really goes.')
  if (labels.some((l) => l.startsWith('xn--')) || /[^\x00-\x7f]/.test(host)) {
    warnings.push('The name uses special characters that can imitate another site.')
  }
  if (/:\d+$/.test(hostAndPort) && !/:(80|443)$/.test(hostAndPort)) warnings.push('Uses an unusual port number.')

  if (!isIp && labels.length > 1) {
    const depth = labels.length > 2 && SECOND_LEVEL.includes(labels[labels.length - 2]) ? 3 : 2
    const owner = labels[labels.length - depth]
    const words = host.split(/[.-]/)
    const brand = BRANDS.find(
      (b) => owner !== b && (words.includes(b) || owner.replace(/0/g, 'o').replace(/1/g, 'l') === b)
    )
    if (brand) warnings.push(`Looks like it could be imitating "${brand}". The real site name here is ${labels.slice(-depth).join('.')}.`)
  }

  return warnings
}
