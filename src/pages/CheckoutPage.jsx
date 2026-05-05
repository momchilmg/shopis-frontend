import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createOrder } from '../api/ordersApi.js'
import { useCart } from '../cart/useCart.js'
import CheckoutForm from '../components/CheckoutForm.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import OrderSummary from '../components/OrderSummary.jsx'
import { hasBasicEmailFormat, isBlank } from '../common/validation.js'

const initialFormValues = {
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  shippingAddress: '',
}

function validateField(values, fieldName) {
  const value = values[fieldName]

  if (isBlank(value)) {
    return 'This field is required.'
  }

  if (fieldName === 'customerName' && value.trim().length > 150) {
    return 'Customer name must be 150 characters or fewer.'
  }

  if (fieldName === 'customerEmail') {
    if (value.trim().length > 254) {
      return 'Customer email must be 254 characters or fewer.'
    }

    if (!hasBasicEmailFormat(value.trim())) {
      return 'Enter a valid email address.'
    }
  }

  if (fieldName === 'customerPhone' && value.trim().length > 30) {
    return 'Customer phone must be 30 characters or fewer.'
  }

  if (fieldName === 'shippingAddress' && value.trim().length > 500) {
    return 'Shipping address must be 500 characters or fewer.'
  }

  return ''
}

function validateCartItems(items) {
  if (items.length === 0) {
    return 'Add at least one cart item before placing an order.'
  }

  const invalidItem = items.find((item) => {
    const productId = Number(item.productId)
    const quantity = Number(item.quantity)

    return (
      !Number.isInteger(productId) ||
      productId <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    )
  })

  if (invalidItem) {
    return 'Cart items must have a valid product and quantity before checkout.'
  }

  return ''
}

function validateCheckout(values, items) {
  return {
    fieldErrors: {
      customerName: validateField(values, 'customerName'),
      customerEmail: validateField(values, 'customerEmail'),
      customerPhone: validateField(values, 'customerPhone'),
      shippingAddress: validateField(values, 'shippingAddress'),
    },
    cartError: validateCartItems(items),
  }
}

function hasValidationErrors(fieldErrors, cartError) {
  return Object.values(fieldErrors).some(Boolean) || Boolean(cartError)
}

function toOrderRequest(values, items) {
  return {
    customerName: values.customerName.trim(),
    customerEmail: values.customerEmail.trim(),
    customerPhone: values.customerPhone.trim(),
    shippingAddress: values.shippingAddress.trim(),
    items: items.map((item) => ({
      productId: Number(item.productId),
      quantity: Number(item.quantity),
    })),
  }
}

function getCheckoutFailureGuidance(error) {
  if (error?.status === 0) {
    return 'Check that the server is running, then place the order again.'
  }

  if (error?.status >= 500) {
    return 'The server had a problem. Try again later.'
  }

  return 'Correct the checkout details or review cart quantities, then place the order again.'
}

function CheckoutPage() {
  const navigate = useNavigate()
  const { items, itemCount, cartTotal, clearCart } = useCart()
  const isMountedRef = useRef(true)
  const submitLockRef = useRef(false)
  const [values, setValues] = useState(initialFormValues)
  const [fieldErrors, setFieldErrors] = useState({})
  const [cartError, setCartError] = useState('')
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false
    }
  }, [])

  function handleChange(fieldName, value) {
    setValues((currentValues) => ({
      ...currentValues,
      [fieldName]: value,
    }))
    setFieldErrors((currentErrors) => ({
      ...currentErrors,
      [fieldName]: '',
    }))
    setSubmitError(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (submitLockRef.current) {
      return
    }

    const validation = validateCheckout(values, items)
    setFieldErrors(validation.fieldErrors)
    setCartError(validation.cartError)
    setSubmitError(null)

    if (hasValidationErrors(validation.fieldErrors, validation.cartError)) {
      return
    }

    submitLockRef.current = true
    setIsSubmitting(true)

    try {
      const order = await createOrder(toOrderRequest(values, items))

      if (isMountedRef.current) {
        clearCart()
        navigate('/order-confirmation', { state: { order } })
      }
    } catch (error) {
      submitLockRef.current = false

      if (isMountedRef.current) {
        setSubmitError(error)
        setIsSubmitting(false)
      }
    }
  }

  return (
    <section className="checkout-page" aria-labelledby="checkout-title">
      <div className="page-header">
        <h1 id="checkout-title">Checkout</h1>
        <p className="page-description">
          Enter customer and shipping details to submit the current cart.
        </p>
        <div className="page-actions">
          <Link to="/cart" className="button-link">
            Back to cart
          </Link>
          <Link to="/products" className="button-link">
            Continue shopping
          </Link>
        </div>
      </div>

      <div className="checkout-layout">
        <div className="checkout-form-panel">
          {submitError && (
            <ErrorMessage
              id="checkout-submit-error"
              title="Order could not be submitted"
              error={submitError}
              alert
            >
              <p>{getCheckoutFailureGuidance(submitError)}</p>
              <div className="status-actions">
                <Link to="/cart" className="button-link">
                  Review cart
                </Link>
              </div>
            </ErrorMessage>
          )}

          {cartError && (
            <ErrorMessage
              id="checkout-cart-error"
              title="Cart needs attention"
              message={cartError}
              alert
            />
          )}

          <CheckoutForm
            values={values}
            errors={fieldErrors}
            isSubmitting={isSubmitting}
            onChange={handleChange}
            onSubmit={handleSubmit}
          />
        </div>

        <OrderSummary
          items={items}
          itemCount={itemCount}
          cartTotal={cartTotal}
        />
      </div>
    </section>
  )
}

export default CheckoutPage
