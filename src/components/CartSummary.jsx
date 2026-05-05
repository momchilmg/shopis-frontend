import { formatCurrency } from '../common/formatters.js'

function CartSummary({ itemCount, cartTotal }) {
  return (
    <aside className="cart-summary" aria-labelledby="cart-summary-title">
      <h2 id="cart-summary-title">Cart total</h2>
      <dl>
        <div>
          <dt>Items</dt>
          <dd>{itemCount}</dd>
        </div>
        <div>
          <dt>Estimated total</dt>
          <dd>{formatCurrency(cartTotal, 'Total unavailable')}</dd>
        </div>
      </dl>
      <p>
        This total is for customer feedback only. Final totals are confirmed when an order is placed.
      </p>
    </aside>
  )
}

export default CartSummary
