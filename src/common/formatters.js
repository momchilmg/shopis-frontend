const currencyFormatter = new Intl.NumberFormat('bg-BG', {
  style: 'currency',
  currency: 'EUR',
})

const dateTimeFormatter = new Intl.DateTimeFormat('bg-BG', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function formatCurrency(value, fallback = 'Price unavailable') {
  if (value === null || value === undefined || value === '') {
    return fallback
  }

  const amount = Number(value)

  if (!Number.isFinite(amount)) {
    return fallback
  }

  return currencyFormatter.format(amount)
}

export function formatDateTime(value) {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return dateTimeFormatter.format(date)
}