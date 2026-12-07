import assert from 'node:assert/strict'
import { test } from 'node:test'
import { contactPayload, toCsv, upiPayload, wifiPayload } from '../src/utils/payloads.ts'
import { parseQRCodeContent } from '../src/utils/qrParser.ts'
import { assess, checkLink } from '../src/utils/safety.ts'
import { buildPayUrl, formatAmount } from '../src/utils/upi.ts'

test('created codes read back as the same data', () => {
  const wifi = parseQRCodeContent(wifiPayload('Cafe;"1"', 'p:a,ss\\word'))
  assert.equal(wifi.data.ssid, 'Cafe;"1"')
  assert.equal(wifi.data.password, 'p:a,ss\\word')
  assert.equal(parseQRCodeContent(upiPayload('a.b@bank', 'A B')).data.pn, 'A B')
  assert.equal(parseQRCodeContent(contactPayload('Sam', '+100', '')).data.phone, '+100')
})

test('locations and events are recognised', () => {
  assert.equal(parseQRCodeContent('geo:25.19,55.27?q=25.19,55.27(Tower)').data.label, 'Tower')
  const event = parseQRCodeContent('BEGIN:VEVENT\nSUMMARY:Demo\nDTSTART:20261231T180000Z\nEND:VEVENT')
  assert.equal(event.type, 'EVENT')
  assert.equal(event.data.start, Date.UTC(2026, 11, 31, 18, 0, 0))
})

test('payment links drop empty values and only fill a missing amount', () => {
  assert.equal(buildPayUrl('upi://pay?pa=a@b&pn=A B&am=', '5'), 'upi://pay?pa=a@b&pn=A%20B&am=5')
  assert.equal(buildPayUrl('upi://pay?pa=a@b&am=10', '5'), 'upi://pay?pa=a@b&am=10')
  assert.equal(formatAmount('250'), '₹250.00')
})

test('risky links are flagged and ordinary ones are not', () => {
  assert.deepEqual(checkLink('https://accounts.google.com/signin'), [])
  assert.deepEqual(checkLink('https://www.amazon.co.uk'), [])
  for (const url of [
    'http://example.com',
    'https://google.com.evil.io',
    'https://paypa1.com',
    'https://bit.ly/x',
    'https://192.168.1.1/a',
    'https://google.com@evil.io',
  ]) {
    assert.ok(checkLink(url).length > 0, url)
  }
})

test('exported cells cannot run as spreadsheet formulas', () => {
  assert.equal(toCsv([['=1+1', 'a"b']]), '"\'=1+1","a""b"')
})

test('a known payee with a new UPI ID is the strongest warning', () => {
  const scan = parseQRCodeContent('upi://pay?pa=new@bank&pn=Corner%20Shop&am=250')
  const first = assess(scan, { knownPayees: [], payees: {} })
  assert.equal(first.level, 'caution')
  assert.equal(first.summary, 'Pays ₹250.00 to Corner Shop')
  assert.equal(assess(scan, { knownPayees: ['old@bank'], payees: { 'corner shop': ['old@bank'] } }).level, 'danger')
  assert.equal(assess(scan, { knownPayees: ['new@bank'], payees: { 'corner shop': ['new@bank'] } }).level, 'clear')
})
