export function formatAmount(amount: string | number, currency = 'INR'): string {
  const value = Number(amount)
  if (!Number.isFinite(value)) return 'Invalid amount'
  return currency === 'INR' ? `₹${value.toFixed(2)}` : `${currency} ${value.toFixed(2)}`
}

export const isAmount = (text: string) => /^\d{1,7}(\.\d{1,2})?$/.test(text) && Number(text) > 0

export function buildPayUrl(raw: string, amount?: string): string {
  const [base, query = ''] = raw.split('?')
  const params = query.split('&').filter((p) => p && !p.endsWith('='))
  if (amount && isAmount(amount) && !params.some((p) => p.startsWith('am='))) params.push(`am=${amount}`)
  return `${base}?${params.join('&')}`.replace(/ /g, '%20')
}
