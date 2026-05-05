export function isBlank(value) {
  return !String(value ?? '').trim()
}

export function hasBasicEmailFormat(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? '').trim())
}

export function hasErrors(errors) {
  return Object.values(errors).some(Boolean)
}