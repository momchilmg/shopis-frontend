import { apiRequest, buildQuery } from './httpClient.js'

function categoryRequest(category) {
  return {
    name: category.name,
  }
}

export function getCategories() {
  return apiRequest('/api/categories')
}

export function getCategoryById(id) {
  return apiRequest(`/api/categories/${encodeURIComponent(id)}`)
}

export function getCategoryProducts(categoryId, page = 1, pageSize = 10) {
  const query = buildQuery({ page, pageSize })
  return apiRequest(`/api/categories/${encodeURIComponent(categoryId)}/products?${query}`)
}

export function createCategory(category) {
  return apiRequest('/api/categories', {
    method: 'POST',
    body: categoryRequest(category),
  })
}

export function updateCategory(id, category) {
  return apiRequest(`/api/categories/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: categoryRequest(category),
  })
}

export function deleteCategory(id) {
  return apiRequest(`/api/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}
