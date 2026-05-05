import FieldError from './FieldError.jsx'

function ProductForm({
  mode = 'create',
  values,
  errors,
  categories,
  isSubmitting,
  canSubmit,
  onFieldChange,
  onSubmit,
  onCancel,
}) {
  const isEditMode = mode === 'edit'
  const submitLabel = isEditMode ? 'Update product' : 'Create product'
  const pendingLabel = isEditMode ? 'Updating product...' : 'Creating product...'

  return (
    <form className="form-stack management-form" onSubmit={onSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="product-name">Name</label>
        <input
          id="product-name"
          name="name"
          type="text"
          value={values.name}
          onChange={(event) => onFieldChange('name', event.target.value)}
          aria-describedby={errors.name ? 'product-name-error' : undefined}
          aria-invalid={errors.name ? 'true' : undefined}
          disabled={isSubmitting}
          maxLength={150}
          required
        />
        <FieldError id="product-name-error" message={errors.name} />
      </div>

      <div className="form-field">
        <label htmlFor="product-description">Description</label>
        <textarea
          id="product-description"
          name="description"
          value={values.description}
          onChange={(event) =>
            onFieldChange('description', event.target.value)
          }
          aria-describedby={
            errors.description ? 'product-description-error' : undefined
          }
          aria-invalid={errors.description ? 'true' : undefined}
          maxLength={1000}
          disabled={isSubmitting}
          rows="4"
          required
        />
        <FieldError
          id="product-description-error"
          message={errors.description}
        />
      </div>

      <div className="form-field">
        <label htmlFor="product-price">Price</label>
        <input
          id="product-price"
          name="price"
          type="text"
          inputMode="decimal"
          value={values.price}
          onChange={(event) => onFieldChange('price', event.target.value)}
          aria-describedby={errors.price ? 'product-price-error' : undefined}
          aria-invalid={errors.price ? 'true' : undefined}
          disabled={isSubmitting}
          required
        />
        <FieldError id="product-price-error" message={errors.price} />
      </div>

      <div className="form-field">
        <label htmlFor="product-stock">Stock quantity</label>
        <input
          id="product-stock"
          name="stockQuantity"
          type="text"
          inputMode="numeric"
          value={values.stockQuantity}
          onChange={(event) =>
            onFieldChange('stockQuantity', event.target.value)
          }
          aria-describedby={
            errors.stockQuantity ? 'product-stock-error' : undefined
          }
          aria-invalid={errors.stockQuantity ? 'true' : undefined}
          disabled={isSubmitting}
          required
        />
        <FieldError
          id="product-stock-error"
          message={errors.stockQuantity}
        />
      </div>

      <div className="form-field">
        <label htmlFor="product-category">Category</label>
        <select
          id="product-category"
          name="categoryId"
          value={values.categoryId}
          onChange={(event) => onFieldChange('categoryId', event.target.value)}
          disabled={isSubmitting || categories.length === 0}
          aria-describedby={
            errors.categoryId ? 'product-category-error' : undefined
          }
          aria-invalid={errors.categoryId ? 'true' : undefined}
          required
        >
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <FieldError
          id="product-category-error"
          message={errors.categoryId}
        />
      </div>

      <div className="form-actions">
        <button type="submit" disabled={isSubmitting || !canSubmit}>
          {isSubmitting ? pendingLabel : submitLabel}
        </button>
        {isEditMode && (
          <button type="button" onClick={onCancel} disabled={isSubmitting}>
            Cancel edit
          </button>
        )}
      </div>
    </form>
  )
}

export default ProductForm
