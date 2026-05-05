import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getCategoryProducts } from '../api/categoriesApi.js'
import EmptyState from '../components/EmptyState.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import LoadingState from '../components/LoadingState.jsx'
import PaginationControls from '../components/PaginationControls.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import {
  DEFAULT_PAGE_SIZE,
  createInitialPagination,
  normalizePaginatedResponse,
} from '../common/pagination.js'

const PAGE_SIZE = DEFAULT_PAGE_SIZE
const initialPagination = createInitialPagination(PAGE_SIZE)

function CategoryProductsPage() {
  const { categoryId } = useParams()

  return <CategoryProductsContent key={categoryId} categoryId={categoryId} />
}

function CategoryProductsContent({ categoryId }) {
  const [page, setPage] = useState(1)
  const [productsPage, setProductsPage] = useState(initialPagination)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let ignore = false

    async function loadCategoryProducts() {
      setIsLoading(true)
      setError(null)

      try {
        const data = await getCategoryProducts(categoryId, page, PAGE_SIZE)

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

    loadCategoryProducts()

    return () => {
      ignore = true
    }
  }, [categoryId, page, reloadKey])

  function handleRetry() {
    setReloadKey((currentKey) => currentKey + 1)
  }

  function handlePageChange(nextPage) {
    setPage(nextPage)
  }

  return (
    <section className="category-products-page" aria-labelledby="category-products-title">
      <div className="page-header">
        <h1 id="category-products-title">Category Products</h1>
        <p className="page-description">
          Browse products in the selected category.
        </p>
        <div className="page-actions">
          <Link to="/products" className="button-link">
            Back to all products
          </Link>
        </div>
      </div>

      {isLoading && <LoadingState message="Loading category products." />}

      {!isLoading && error && (
        <div className="state-stack">
          <ErrorMessage
            title="Category products could not be loaded"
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
          title="No products are available in this category."
          message="You can return to all products to keep browsing."
        >
          <Link to="/products" className="button-link">
            Back to all products
          </Link>
        </EmptyState>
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

export default CategoryProductsPage
