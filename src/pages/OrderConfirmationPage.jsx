import { Link, useLocation } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'
import OrderDetails from '../components/OrderDetails.jsx'
import SuccessMessage from '../components/SuccessMessage.jsx'

function OrderConfirmationPage() {
  const location = useLocation()
  const order = location.state?.order

  return (
    <section
      className="order-confirmation-page"
      aria-labelledby="order-confirmation-title"
    >
      <div className="page-header">
        <h1 id="order-confirmation-title">Order Confirmation</h1>
        <p className="page-description">
          Order details from the completed checkout.
        </p>
        <div className="page-actions">
          <Link to="/products" className="button-link">
            Continue shopping
          </Link>
          <Link to="/orders/lookup" className="button-link">
            Look up an order
          </Link>
        </div>
      </div>

      {!order && (
        <EmptyState
          title="No order confirmation is available."
          message="You can continue shopping or look up an order by order number and email."
        >
          <Link to="/products" className="button-link">
            Continue shopping
          </Link>
          <Link to="/orders/lookup" className="button-link">
            Look up an order
          </Link>
        </EmptyState>
      )}

      {order && (
        <div className="state-stack">
          <SuccessMessage
            title="Order accepted"
            message="The order has been placed and the details are shown below."
          />
          <OrderDetails order={order} />
        </div>
      )}
    </section>
  )
}

export default OrderConfirmationPage
