const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
const NETWORK_ERROR_MESSAGE = 'The server could not be reached. Please try again.'

function buildUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${normalizedPath}`
}

function getErrorMessage(data, response) {
  if (data && typeof data.message === 'string' && data.message.trim()) {
    return data.message
  }

  return response.statusText || `Request failed with status ${response.status}`
}

async function parseResponse(response) {
  if (response.status === 204) {
    return null
  }

  const text = await response.text()

  if (!text) {
    return null
  }

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function createApiError(message, status, data) {
  const error = new Error(message)
  error.status = status
  error.data = data
  return error
}

export async function apiRequest(path, options = {}) {
  const { body, headers, ...requestOptions } = options
  const hasBody = body !== undefined

  try {
    const response = await fetch(buildUrl(path), {
      ...requestOptions,
      headers: {
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: hasBody ? JSON.stringify(body) : undefined,
    })

    const data = await parseResponse(response)

    if (!response.ok) {
      throw createApiError(getErrorMessage(data, response), response.status, data)
    }

    return data
  } catch (error) {
    if (error.status) {
      throw error
    }

    throw createApiError(NETWORK_ERROR_MESSAGE, 0, null)
  }
}

export function buildQuery(params) {
  const query = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      query.set(key, String(value))
    }
  })

  return query.toString()
}
