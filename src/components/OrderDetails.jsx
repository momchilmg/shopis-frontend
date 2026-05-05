import { formatCurrency, formatDateTime } from '../common/formatters.js'

function OrderDetails({ order }) {
  const createdAt = formatDateTime(order.createdAtUtc)
  const items = Array.isArray(order.items) ? order.items : []

  return (
    <article className="order-details" aria-labelledby="order-details-title">
      <div className="order-details-header">
        <h2 id="order-details-title">Order {order.orderNumber}</h2>
        <p>Final totals and items.</p>
      </div>

      <dl className="order-details-facts">
        <div>
          <dt>Order number</dt>
          <dd>{order.orderNumber}</dd>
        </div>
        <div>
          <dt>Customer name</dt>
          <dd>{order.customerName}</dd>
        </div>
        <div>
          <dt>Customer email</dt>
          <dd>{order.customerEmail}</dd>
        </div>
        {order.customerPhone && (
          <div>
            <dt>Customer phone</dt>
            <dd>{order.customerPhone}</dd>
          </div>
        )}
        {order.shippingAddress && (
          <div>
            <dt>Shipping address</dt>
            <dd>{order.shippingAddress}</dd>
          </div>
        )}
        {createdAt && (
          <div>
            <dt>Created</dt>
            <dd>{createdAt}</dd>
          </div>
        )}
        <div>
          <dt>Total amount</dt>
          <dd>{formatCurrency(order.totalAmount)}</dd>
        </div>
      </dl>

      <section className="order-items" aria-labelledby="order-items-title">
        <h3 id="order-items-title">Order items</h3>
        {items.length > 0 ? (
          <ul className="order-items-list">
            {items.map((item) => (
              <li key={item.id ?? `${item.productId}-${item.productNameSnapshot}`}>
                <div className="order-item-main">
                  <strong>{item.productNameSnapshot}</strong>
                  <span>Product ID {item.productId}</span>
                </div>
                <dl>
                  <div>
                    <dt>Unit price</dt>
                    <dd>{formatCurrency(item.unitPriceSnapshot, 'Amount unavailable')}</dd>
                  </div>
                  <div>
                    <dt>Quantity</dt>
                    <dd>{item.quantity}</dd>
                  </div>
                  <div>
                    <dt>Line total</dt>
                    <dd>{formatCurrency(item.lineTotalSnapshot, 'Amount unavailable')}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        ) : (
          <p className="order-items-empty">No item snapshots were returned.</p>
        )}
      </section>
    </article>
  )
}

export default OrderDetails
