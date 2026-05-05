export const DEFAULT_PAGE_SIZE = 10

export function createInitialPagination(pageSize = DEFAULT_PAGE_SIZE) {
  return {
    items: [],
    page: 1,
    pageSize,
    totalCount: 0,
    totalPages: 0,
  }
}

export function toPositiveInteger(value, fallback) {
  const number = Number(value)

  if (!Number.isFinite(number) || number < 1) {
    return fallback
  }

  return Math.trunc(number)
}

export function toNonNegativeInteger(value, fallback) {
  const number = Number(value)

  if (!Number.isFinite(number) || number < 0) {
    return fallback
  }

  return Math.trunc(number)
}

export function normalizePaginatedResponse(
  data,
  requestedPage = 1,
  pageSizeFallback = DEFAULT_PAGE_SIZE,
) {
  const pageSize = toPositiveInteger(data?.pageSize, pageSizeFallback)
  const totalCount = toNonNegativeInteger(data?.totalCount, 0)
  const totalPages = toNonNegativeInteger(
    data?.totalPages,
    totalCount > 0 ? Math.ceil(totalCount / pageSize) : 0,
  )

  return {
    items: Array.isArray(data?.items) ? data.items : [],
    page: toPositiveInteger(data?.page, requestedPage),
    pageSize,
    totalCount,
    totalPages,
  }
}