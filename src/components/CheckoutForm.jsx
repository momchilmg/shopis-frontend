import FieldError from './FieldError.jsx'
import { getFieldErrorId } from '../common/formIds.js'

const fields = [
  {
    name: 'customerName',
    label: 'Customer name',
    autoComplete: 'name',
    maxLength: 150,
  },
  {
    name: 'customerEmail',
    label: 'Customer email',
    type: 'email',
    autoComplete: 'email',
    maxLength: 254,
  },
  {
    name: 'customerPhone',
    label: 'Customer phone',
    type: 'tel',
    autoComplete: 'tel',
    maxLength: 30,
  },
]

function CheckoutForm({ values, errors, isSubmitting, onChange, onSubmit }) {
  return (
    <form className="form-stack checkout-form" onSubmit={onSubmit} noValidate>
      {fields.map((field) => {
        const error = errors[field.name]
        const errorId = getFieldErrorId(field.name)

        return (
          <div className="form-field" key={field.name}>
            <label htmlFor={field.name}>{field.label}</label>
            <input
              id={field.name}
              name={field.name}
              type={field.type ?? 'text'}
              value={values[field.name]}
              maxLength={field.maxLength}
              autoComplete={field.autoComplete}
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => onChange(field.name, event.target.value)}
            />
            <FieldError id={errorId} message={error} />
          </div>
        )
      })}

      <div className="form-field">
        <label htmlFor="shippingAddress">Shipping address</label>
        <textarea
          id="shippingAddress"
          name="shippingAddress"
          value={values.shippingAddress}
          maxLength={500}
          rows="5"
          autoComplete="shipping street-address"
          required
          aria-invalid={Boolean(errors.shippingAddress)}
          aria-describedby={
            errors.shippingAddress ? getFieldErrorId('shippingAddress') : undefined
          }
          onChange={(event) =>
            onChange('shippingAddress', event.target.value)
          }
        />
        <FieldError
          id={getFieldErrorId('shippingAddress')}
          message={errors.shippingAddress}
        />
      </div>

      <div className="form-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Placing order...' : 'Place order'}
        </button>
      </div>
    </form>
  )
}

export default CheckoutForm
