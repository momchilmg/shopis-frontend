import { useEffect, useState } from 'react'
import { getCategories } from '../api/categoriesApi.js'
import CategoryList from '../components/CategoryList.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import LoadingState from '../components/LoadingState.jsx'
import PaginationControls from '../components/PaginationControls.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import { getProducts } from '../api/productsApi.js'
import {
  DEFAULT_PAGE_SIZE,
  createInitialPagination,
  normalizePaginatedResponse,
} from '../common/pagination.js'

const PAGE_SIZE = DEFAULT_PAGE_SIZE
const initialPagination = createInitialPagination(PAGE_SIZE)

function ProductsPage() {
  const [page, setPage] = useState(1)
  const [productsPage, setProductsPage] = useState(initialPagination)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [categories, setCategories] = useState([])
  const [areCategoriesLoading, setAreCategoriesLoading] = useState(true)
  const [categoryError, setCategoryError] = useState(null)
  const [categoryReloadKey, setCategoryReloadKey] = useState(0)

  useEffect(() => {
    let ignore = false

    async function loadProducts() {
      setIsLoading(true)
      setError(null)

      try {
        const data = await getProducts(page, PAGE_SIZE)

        if (!ignore) {
          setProductsPage(normalizePaginatedResponse(data, page, PAGE_SIZE))
        }
      } catch (loadError) {
        if (!ignore) {
          setError(loadError)
        }
      } finally {
        if (!ignore) {
          setIsLoading(false)
        }
      }
    }

    loadProducts()

    return () => {
      ignore = true
    }
  }, [page, reloadKey])

  useEffect(() => {
    let ignore = false

    async function loadCategories() {
      setAreCategoriesLoading(true)
      setCategoryError(null)

      try {
        const data = await getCategories()

        if (!ignore) {
          setCategories(Array.isArray(data) ? data : [])
        }
      } catch (loadError) {
        if (!ignore) {
          setCategoryError(loadError)
        }
      } finally {
        if (!ignore) {
          setAreCategoriesLoading(false)
        }
      }
    }

    loadCategories()

    return () => {
      ignore = true
    }
  }, [categoryReloadKey])

  function handleRetry() {
    setReloadKey((currentKey) => currentKey + 1)
  }

  function handleCategoryRetry() {
    setCategoryReloadKey((currentKey) => currentKey + 1)
  }

  function handlePageChange(nextPage) {
    setPage(nextPage)
  }

  return (
    <section className="products-page" aria-labelledby="products-title">
      <div className="page-header">
        <h1 id="products-title">Products</h1>
        <p className="page-description">
          Browse products from the catalog.
        </p>
      </div>

      <CategoryList
        categories={categories}
        isLoading={areCategoriesLoading}
        error={categoryError}
        onRetry={handleCategoryRetry}
      />

      {isLoading && <LoadingState message="Loading products." />}

      {!isLoading && error && (
        <div className="state-stack">
          <ErrorMessage
            title="Products could not be loaded"
            error={error}
            alert
          />
          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && productsPage.items.length === 0 && (
        <EmptyState
          title="No products are available."
          message="The server returned an empty product list."
        />
      )}

      {!isLoading && !error && productsPage.items.length > 0 && (
        <div className="product-results">
          <ProductGrid products={productsPage.items} />
          <PaginationControls
            page={productsPage.page}
            pageSize={productsPage.pageSize}
            totalCount={productsPage.totalCount}
            totalPages={productsPage.totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </section>
  )
}

export default ProductsPage
