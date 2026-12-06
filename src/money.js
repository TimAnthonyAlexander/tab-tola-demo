// Money is stored as whole cents, so €10.50 is 1050.

export function parseAmount(text) {
  const value = parseFloat(String(text).trim())
  if (Number.isNaN(value)) return null
  return Math.round(value * 100)
}

export function formatAmount(cents, currency = 'EUR') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100)
}
