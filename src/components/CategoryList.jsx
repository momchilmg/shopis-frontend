import { Link } from 'react-router-dom'
import EmptyState from './EmptyState.jsx'
import ErrorMessage from './ErrorMessage.jsx'
import LoadingState from './LoadingState.jsx'

function CategoryList({ categories, isLoading, error, onRetry }) {
  return (
    <section className="category-navigation" aria-labelledby="categories-title">
      <div className="section-header">
        <h2 id="categories-title">Categories</h2>
        <p>Choose a category to browse its products.</p>
      </div>

      {isLoading && <LoadingState message="Loading categories." />}

      {!isLoading && error && (
        <div className="state-stack">
          <ErrorMessage
            title="Categories could not be loaded"
            error={error}
            alert
          />
          <button type="button" onClick={onRetry}>
            Retry categories
          </button>
        </div>
      )}

      {!isLoading && !error && categories.length === 0 && (
        <EmptyState
          title="No categories are available."
          message="Product browsing is still available."
        />
      )}

      {!isLoading && !error && categories.length > 0 && (
        <nav aria-label="Product categories">
          <ul className="category-list">
            {categories.map((category) => (
              <li key={category.id}>
                <Link to={`/categories/${category.id}`}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </section>
  )
}

export default CategoryList
