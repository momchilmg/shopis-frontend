import FieldError from './FieldError.jsx'

function CategoryForm({
  mode = 'create',
  name,
  nameError,
  isSubmitting,
  onNameChange,
  onSubmit,
  onCancel,
}) {
  const errorId = 'category-name-error'
  const isEditMode = mode === 'edit'
  const submitLabel = isEditMode ? 'Update category' : 'Create category'
  const pendingLabel = isEditMode ? 'Updating category...' : 'Creating category...'

  return (
    <form className="form-stack management-form" onSubmit={onSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="category-name">Category name</label>
        <input
          id="category-name"
          name="name"
          type="text"
          value={name}
          maxLength={100}
          autoComplete="off"
          required
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? errorId : undefined}
          onChange={(event) => onNameChange(event.target.value)}
        />
        <FieldError id={errorId} message={nameError} />
      </div>

      <div className="form-actions">
        <button type="submit" disabled={isSubmitting}>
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

export default CategoryForm
