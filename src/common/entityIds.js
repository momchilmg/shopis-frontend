export function getCategoryId(category) {
  return category?.id ?? category?.categoryId
}

export function getCategoryKey(categoryOrId) {
  const categoryId =
    categoryOrId && typeof categoryOrId === 'object'
      ? getCategoryId(categoryOrId)
      : categoryOrId

  return categoryId === undefined || categoryId === null ? '' : String(categoryId)
}

export function getProductId(product) {
  return product?.id ?? product?.productId
}

export function getProductRouteId(productOrId) {
  const rawId =
    productOrId && typeof productOrId === 'object'
      ? getProductId(productOrId)
      : productOrId

  const numericId = Number(rawId)

  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null
  }

  return String(numericId)
}