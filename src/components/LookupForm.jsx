import FieldError from './FieldError.jsx'
import { getFieldErrorId } from '../common/formIds.js'

function LookupForm({ values, errors, isSubmitting, onChange, onSubmit }) {
  return (
    <form className="form-stack lookup-form" onSubmit={onSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="orderNumber">Order number</label>
        <input
          id="orderNumber"
          name="orderNumber"
          type="text"
          value={values.orderNumber}
          maxLength={40}
          autoComplete="off"
          required
          aria-invalid={Boolean(errors.orderNumber)}
          aria-describedby={
            errors.orderNumber ? getFieldErrorId('orderNumber') : undefined
          }
          onChange={(event) => onChange('orderNumber', event.target.value)}
        />
        <FieldError
          id={getFieldErrorId('orderNumber')}
          message={errors.orderNumber}
        />
      </div>

      <div className="form-field">
        <label htmlFor="lookupCustomerEmail">Customer email</label>
        <input
          id="lookupCustomerEmail"
          name="customerEmail"
          type="email"
          value={values.customerEmail}
          maxLength={254}
          autoComplete="email"
          required
          aria-invalid={Boolean(errors.customerEmail)}
          aria-describedby={
            errors.customerEmail ? getFieldErrorId('customerEmail') : undefined
          }
          onChange={(event) => onChange('customerEmail', event.target.value)}
        />
        <FieldError
          id={getFieldErrorId('customerEmail')}
          message={errors.customerEmail}
        />
      </div>

      <div className="form-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Looking up order...' : 'Find order'}
        </button>
      </div>
    </form>
  )
}

export default LookupForm
