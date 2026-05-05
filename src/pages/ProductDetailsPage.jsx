import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProductById } from '../api/productsApi.js'
import { useCart } from '../cart/useCart.js'
import EmptyState from '../components/EmptyState.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import LoadingState from '../components/LoadingState.jsx'
import QuantityControl from '../components/QuantityControl.jsx'
import SuccessMessage from '../components/SuccessMessage.jsx'
import { formatCurrency } from '../common/formatters.js'

function ProductDetailsPage() {
  const { productId } = useParams()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadProduct() {
      setIsLoading(true)
      setError(null)

      try {
        const data = await getProductById(productId)

        if (!ignore) {
          setProduct(data)
          setQuantity(1)
          setSuccessMessage('')
        }
      } catch (loadError) {
        if (!ignore) {
          setProduct(null)
          setError(loadError)
          setSuccessMessage('')
        }
      } finally {
        if (!ignore) {
          setIsLoading(false)
        }
      }
    }

    loadProduct()

    return () => {
      ignore = true
    }
  }, [productId, reloadKey])

  function handleRetry() {
    setReloadKey((currentKey) => currentKey + 1)
  }

  function handleQuantityChange(nextQuantity) {
    if (product.stockQuantity === 0) { return }
    nextQuantity = Math.min(nextQuantity, product.stockQuantity)
    setQuantity(nextQuantity)
    setSuccessMessage('')
  }

  function handleAddToCart() {
    if (!product || !Number.isInteger(quantity) || quantity < 1) {
      return
    }

    if (product.stockQuantity === 0) {
      setSuccessMessage('Sorry, this product is out of stock.')
      return
    }

    addItem({
      productId: product.id ?? product.productId ?? productId,
      name: product.name,
      price: product.price,
      stockQuantity: product.stockQuantity,
      quantity,
    })
    setSuccessMessage(`${product.name} was added to your cart.`)
  }

  const isNotFound = error?.status === 404

  return (
    <section className="product-details-page" aria-labelledby="product-details-title">
      <div className="page-header">
        <h1 id="product-details-title">Product Details</h1>
        <p className="page-description">
          View product information from the catalog.
        </p>
        <div className="page-actions">
          <Link to="/products" className="button-link">
            Back to products
          </Link>
        </div>
      </div>

      {isLoading && <LoadingState message="Loading product details." />}

      {!isLoading && isNotFound && (
        <EmptyState
          title="Product not found."
          message={
            error?.message || 'The product may be missing.'
          }
        >
          <Link to="/products" className="button-link">
            Back to products
          </Link>
        </EmptyState>
      )}

      {!isLoading && error && !isNotFound && (
        <div className="state-stack">
          <ErrorMessage
            title="Product details could not be loaded"
            error={error}
            alert
          />
          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && product && (
        <article className="product-detail-card">
          <div className="product-detail-content">
            <h2>{product.name}</h2>
            <p className="product-detail-description">{product.description}</p>
            <dl className="product-detail-facts">
              <div>
                <dt>Price</dt>
                <dd>{formatCurrency(product.price, 'Price unavailable')}</dd>
              </div>
              <div>
                <dt>Stock quantity</dt>
                <dd>{product.stockQuantity}</dd>
              </div>
            </dl>
          </div>

          <div className="product-detail-action">
            <QuantityControl
              id="product-quantity"
              value={quantity}
              onChange={handleQuantityChange}
            />
            <button type="button" onClick={handleAddToCart}>
              Add to cart
            </button>
          </div>
          {successMessage && (
            <SuccessMessage
              title={product.stockQuantity === 0 ? "" : "Added to cart"}
              message={successMessage}
            />
          )}
          {successMessage && (
            <div className="product-detail-links">
              <Link to="/products" className="button-link">
                Continue shopping
              </Link>
            </div>
          )}
        </article>
      )}
    </section>
  )
}

export default ProductDetailsPage
