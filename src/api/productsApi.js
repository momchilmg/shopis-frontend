import { apiRequest, buildQuery } from './httpClient.js'

function productRequest(product) {
  return {
    name: product.name,
    description: product.description,
    price: product.price,
    stockQuantity: product.stockQuantity,
    categoryId: product.categoryId,
  }
}

export function getProducts(page = 1, pageSize = 10) {
  const query = buildQuery({ page, pageSize })
  return apiRequest(`/api/products?${query}`)
}

export function getProductById(id) {
  return apiRequest(`/api/products/${encodeURIComponent(id)}`)
}

export function createProduct(product) {
  return apiRequest('/api/products', {
    method: 'POST',
    body: productRequest(product),
  })
}

export function updateProduct(id, product) {
  return apiRequest(`/api/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: productRequest(product),
  })
}

export function deleteProduct(id) {
  return apiRequest(`/api/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}
