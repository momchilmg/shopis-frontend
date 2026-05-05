import { Link } from 'react-router-dom'
import { formatCurrency } from '../common/formatters.js'

function summarizeDescription(description, maxLength = 160) {
  if (!description) {
    return 'No description available.'
  }

  if (description.length <= maxLength) {
    return description
  }

  return `${description.slice(0, maxLength).trimEnd()}...`
}

function ProductCard({ product }) {
  return (
    <article className="product-card">
      <div className="product-card-body">
        <h2>{product.name}</h2>
        <p className="product-description">
          {summarizeDescription(product.description)}
        </p>
        <dl className="product-facts">
          <div>
            <dt>Price</dt>
            <dd>{formatCurrency(product.price)}</dd>
          </div>
          <div>
            <dt>Stock</dt>
            <dd>{product.stockQuantity > 0 ? `${product.stockQuantity} available` : 'Out of stock'}</dd>
          </div>
        </dl>
      </div>
      <Link
        to={`/products/${product.id}`}
        className="button-link"
        aria-label={`View details for ${product.name}`}
      >
        View details
      </Link>
    </article>
  )
}

export default ProductCard
