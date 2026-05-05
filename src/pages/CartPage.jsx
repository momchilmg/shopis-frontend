import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../cart/useCart.js'
import CartLineItem from '../components/CartLineItem.jsx'
import CartSummary from '../components/CartSummary.jsx'
import EmptyState from '../components/EmptyState.jsx'
import SuccessMessage from '../components/SuccessMessage.jsx'

function CartPage() {
  const { items, itemCount, cartTotal, removeItem, updateQuantity } = useCart()
  const [statusMessage, setStatusMessage] = useState('')
  const hasItems = items.length > 0

  function handleQuantityChange(item, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      return
    }

    updateQuantity(item.productId, quantity)
    setStatusMessage(`Updated ${item.name} quantity.`)
  }

  function handleRemove(item) {
    removeItem(item.productId)
    setStatusMessage(`Removed ${item.name} from your cart.`)
  }

  return (
    <section className="cart-page" aria-labelledby="cart-title">
      <div className="page-header">
        <h1 id="cart-title">Cart</h1>
        <p className="page-description">
          Review cart contents before checkout.
        </p>
      </div>

      {statusMessage && (
        <SuccessMessage
          id="cart-edit-status"
          title="Cart updated"
          message={statusMessage}
        />
      )}

      {!hasItems && (
        <EmptyState
          title="Your cart is empty."
          message="Cart contents are kept only while this app session is open."
        >
          <Link to="/products" className="button-link">
            Continue shopping
          </Link>
        </EmptyState>
      )}

      {hasItems && (
        <>
            <div className="cart-review">
            <section className="cart-lines" aria-label="Cart items">
                {items.map((item) => (
                <CartLineItem
                    key={item.productId}
                    item={item}
                    onQuantityChange={handleQuantityChange}
                    onRemove={handleRemove}
                />
                ))}
            </section>
            <CartSummary itemCount={itemCount} cartTotal={cartTotal} />
            </div>
            <div className="page-actions">
            <Link to="/products" className="button-link">
                Continue shopping
            </Link>
            {hasItems && (
                <Link to="/checkout" className="button-link">
                Checkout
                </Link>
            )}
            </div>
        </>
      )}
    </section>
  )
}

export default CartPage
