import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { lookupOrder } from '../api/ordersApi.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import LookupForm from '../components/LookupForm.jsx'
import OrderDetails from '../components/OrderDetails.jsx'
import SuccessMessage from '../components/SuccessMessage.jsx'
import { hasBasicEmailFormat, hasErrors, isBlank } from '../common/validation.js'

const initialValues = {
  orderNumber: '',
  customerEmail: '',
}

function validateLookup(values) {
  const errors = {
    orderNumber: '',
    customerEmail: '',
  }

  if (isBlank(values.orderNumber)) {
    errors.orderNumber = 'Order number is required.'
  } else if (values.orderNumber.trim().length > 40) {
    errors.orderNumber = 'Order number must be 40 characters or fewer.'
  }

  if (isBlank(values.customerEmail)) {
    errors.customerEmail = 'Customer email is required.'
  } else if (values.customerEmail.trim().length > 254) {
    errors.customerEmail = 'Customer email must be 254 characters or fewer.'
  } else if (!hasBasicEmailFormat(values.customerEmail.trim())) {
    errors.customerEmail = 'Enter a valid email address.'
  }

  return errors
}

function toLookupRequest(values) {
  return {
    orderNumber: values.orderNumber.trim(),
    customerEmail: values.customerEmail.trim(),
  }
}

function OrderLookupPage() {
  const lookupRequestIdRef = useRef(0)
  const submitLockRef = useRef(false)
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [lookupError, setLookupError] = useState(null)
  const [order, setOrder] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(fieldName, value) {
    lookupRequestIdRef.current += 1
    setValues((currentValues) => ({
      ...currentValues,
      [fieldName]: value,
    }))
    setErrors((currentErrors) => ({
      ...currentErrors,
      [fieldName]: '',
    }))
    setLookupError(null)
    setOrder(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (submitLockRef.current) {
      return
    }

    const validationErrors = validateLookup(values)
    setErrors(validationErrors)
    setLookupError(null)

    if (hasErrors(validationErrors)) {
      setOrder(null)
      return
    }

    const requestId = lookupRequestIdRef.current + 1
    lookupRequestIdRef.current = requestId
    submitLockRef.current = true
    setIsSubmitting(true)

    try {
      const result = await lookupOrder(toLookupRequest(values))

      if (lookupRequestIdRef.current === requestId) {
        setOrder(result)
      }
    } catch (error) {
      if (lookupRequestIdRef.current === requestId) {
        setOrder(null)
        setLookupError(error)
      }
    } finally {
      submitLockRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <section className="order-lookup-page" aria-labelledby="order-lookup-title">
      <div className="page-header">
        <h1 id="order-lookup-title">Order Lookup</h1>
        <p className="page-description">
          Look up a historical order by order number and customer email.
        </p>
        <div className="page-actions">
          <Link to="/products" className="button-link">
            Back to products
          </Link>
        </div>
      </div>

      <div className="state-stack">
        {lookupError && (
          <ErrorMessage
            id="order-lookup-error"
            title="Order lookup failed"
            error={lookupError}
            alert
          >
            <p>Correct the order number or email, then try again.</p>
          </ErrorMessage>
        )}

        <LookupForm
          values={values}
          errors={errors}
          isSubmitting={isSubmitting}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />

        {order && (
          <div className="state-stack">
            <SuccessMessage
              title="Order found"
              message="The historical order details below."
            />
            <OrderDetails order={order} />
          </div>
        )}
      </div>
    </section>
  )
}

export default OrderLookupPage
