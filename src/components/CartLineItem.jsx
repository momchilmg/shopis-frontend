import { formatCurrency } from '../common/formatters.js'

import QuantityControl from './QuantityControl.jsx'

function getQuantityInputId(productId) {
  return `cart-quantity-${encodeURIComponent(String(productId))}`
}

function CartLineItem({ item, onQuantityChange, onRemove }) {
  return (
    <article className="cart-line-item">
      <div className="cart-line-main">
        <h2>{item.name}</h2>
        <QuantityControl
          id={getQuantityInputId(item.productId)}
          label={`Quantity for ${item.name}`}
          value={item.quantity}
          onChange={(quantity) => onQuantityChange(item, quantity)}
        />
      </div>
      <dl className="cart-line-facts">
        <div>
          <dt>Unit price</dt>
          <dd>{formatCurrency(item.price, 'Price unavailable')}</dd>
        </div>
        <div>
          <dt>Line total</dt>
          <dd>{formatCurrency(item.lineTotal, 'Total unavailable')}</dd>
        </div>
      </dl>
      <div className="cart-line-actions">
        <button
          type="button"
          onClick={() => onRemove(item)}
          aria-label={`Remove ${item.name} from cart`}
        >
          Remove
        </button>
      </div>
    </article>
  )
}

export default CartLineItem
