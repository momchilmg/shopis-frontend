import CartSummary from './CartSummary.jsx'

function formatPrice(price) {
  const amount = Number(price)

  if (!Number.isFinite(amount)) {
    return 'Price unavailable'
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

function OrderSummary({ items, itemCount, cartTotal }) {
  return (
    <aside className="order-summary" aria-labelledby="order-summary-title">
      <div className="order-summary-header">
        <h2 id="order-summary-title">Order summary</h2>
        <p>Shown for customer feedback only.</p>
      </div>

      {items.length > 0 ? (
        <ul className="order-summary-list">
          {items.map((item) => (
            <li key={item.productId}>
              <div>
                <strong>{item.name}</strong>
                <span>
                  {formatPrice(item.price)} x {item.quantity}
                </span>
              </div>
              <span>{formatPrice(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="order-summary-empty">
          Your cart is empty. Add products before placing an order.
        </p>
      )}

      <CartSummary itemCount={itemCount} cartTotal={cartTotal} />
    </aside>
  )
}

export default OrderSummary
