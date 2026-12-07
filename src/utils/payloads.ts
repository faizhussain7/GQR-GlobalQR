const escapeWifi = (value: string) => value.replace(/([\;,":])/g, '\\$1')

const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim()

export const wifiPayload = (ssid: string, password: string) =>
  `WIFI:T:${password ? 'WPA' : 'nopass'};S:${escapeWifi(ssid)};${password ? `P:${escapeWifi(password)};` : ''};`

export const upiPayload = (id: string, name: string) =>
  `upi://pay?pa=${encodeURIComponent(id.trim()).replace(/%40/g, '@')}${name.trim() ? `&pn=${encodeURIComponent(name.trim())}` : ''}&cu=INR`

export const contactPayload = (name: string, phone: string, email: string) =>
  ['BEGIN:VCARD', 'VERSION:3.0', `FN:${oneLine(name)}`, phone && `TEL:${oneLine(phone)}`, email && `EMAIL:${oneLine(email)}`, 'END:VCARD']
    .filter(Boolean)
    .join('\n')

const cell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

export const toCsv = (rows: string[][]) => rows.map((row) => row.map(cell).join(',')).join('\r\n')
