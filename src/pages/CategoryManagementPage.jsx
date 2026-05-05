import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '../api/categoriesApi.js'
import CategoryForm from '../components/CategoryForm.jsx'
import CategoryTable from '../components/CategoryTable.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import LoadingState from '../components/LoadingState.jsx'
import SuccessMessage from '../components/SuccessMessage.jsx'
import { getCategoryId, getCategoryKey } from '../common/entityIds.js'

function validateCategoryName(name) {
  const trimmedName = name.trim()

  if (!trimmedName) {
    return 'Category name is required.'
  }

  if (trimmedName.length > 100) {
    return 'Category name must be 100 characters or fewer.'
  }

  return ''
}

function CategoryManagementPage() {
  const formRequestIdRef = useRef(0)
  const formSubmitLockRef = useRef(false)
  const deleteLockRef = useRef(new Set())
  const [categories, setCategories] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [categoryName, setCategoryName] = useState('')
  const [categoryNameError, setCategoryNameError] = useState('')
  const [formError, setFormError] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [deletingCategoryIds, setDeletingCategoryIds] = useState(new Set())
  const [deleteError, setDeleteError] = useState(null)
  const [deleteSuccessMessage, setDeleteSuccessMessage] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadCategories() {
      setIsLoading(true)
      setError(null)

      try {
        const data = await getCategories()

        if (!ignore) {
          setCategories(Array.isArray(data) ? data : [])
        }
      } catch (loadError) {
        if (!ignore) {
          setCategories([])
          setError(loadError)
        }
      } finally {
        if (!ignore) {
          setIsLoading(false)
        }
      }
    }

    loadCategories()

    return () => {
      ignore = true
    }
  }, [reloadKey])

  function handleRetry() {
    setDeleteError(null)
    setDeleteSuccessMessage('')
    setReloadKey((currentKey) => currentKey + 1)
  }

  function handleCategoryNameChange(name) {
    formRequestIdRef.current += 1
    setCategoryName(name)
    setCategoryNameError('')
    setFormError(null)
    setSuccessMessage('')
    setDeleteError(null)
    setDeleteSuccessMessage('')
  }

  function resetForm() {
    formRequestIdRef.current += 1
    formSubmitLockRef.current = false
    setEditingCategory(null)
    setCategoryName('')
    setCategoryNameError('')
    setFormError(null)
    setSuccessMessage('')
    setDeleteError(null)
    setDeleteSuccessMessage('')
    setIsSubmitting(false)
  }

  function handleEditCategory(category) {
    const categoryId = getCategoryId(category)

    if (categoryId === undefined || categoryId === null) {
      return
    }

    formRequestIdRef.current += 1
    setEditingCategory({
      id: categoryId,
      name: category.name,
    })
    setCategoryName(category.name ?? '')
    setCategoryNameError('')
    setFormError(null)
    setSuccessMessage('')
    setDeleteError(null)
    setDeleteSuccessMessage('')
  }

  async function handleSubmitCategory(event) {
    event.preventDefault()

    if (formSubmitLockRef.current) {
      return
    }

    const nameError = validateCategoryName(categoryName)
    setCategoryNameError(nameError)
    setFormError(null)
    setSuccessMessage('')
    setDeleteError(null)
    setDeleteSuccessMessage('')

    if (nameError) {
      return
    }

    const requestId = formRequestIdRef.current + 1
    const trimmedName = categoryName.trim()
    const isEditMode = Boolean(editingCategory)
    formRequestIdRef.current = requestId
    formSubmitLockRef.current = true
    setIsSubmitting(true)

    try {
      if (isEditMode) {
        await updateCategory(editingCategory.id, { name: trimmedName })
      } else {
        await createCategory({ name: trimmedName })
      }

      if (formRequestIdRef.current === requestId) {
        if (isEditMode) {
          setCategories((currentCategories) =>
            currentCategories.map((category) => {
              const categoryId = category.id ?? category.categoryId

              return categoryId === editingCategory.id
                ? { ...category, name: trimmedName }
                : category
            }),
          )
          setSuccessMessage('Category was updated.')
        } else {
          setSuccessMessage('Category was created.')
        }

        setEditingCategory(null)
        setCategoryName('')
        setReloadKey((currentKey) => currentKey + 1)
      }
    } catch (submitError) {
      if (formRequestIdRef.current === requestId) {
        setFormError(submitError)
      }
    } finally {
      formSubmitLockRef.current = false
      setIsSubmitting(false)
    }
  }

  async function handleDeleteCategory(category) {
    const categoryId = getCategoryId(category)
    const categoryKey = getCategoryKey(categoryId)

    if (
      categoryId === undefined ||
      categoryId === null ||
      deleteLockRef.current.has(categoryKey)
    ) {
      return
    }

    const categoryLabel = category.name || `category ${categoryId}`
    const confirmed = window.confirm(
      `Delete category "${categoryLabel}"? This can only succeed when no products reference it.`,
    )

    if (!confirmed) {
      return
    }

    deleteLockRef.current.add(categoryKey)
    setDeleteError(null)
    setDeleteSuccessMessage('')
    setSuccessMessage('')
    setFormError(null)
    setDeletingCategoryIds((currentIds) => {
      const nextIds = new Set(currentIds)
      nextIds.add(categoryKey)
      return nextIds
    })

    try {
      await deleteCategory(categoryId)

      setCategories((currentCategories) =>
        currentCategories.filter((currentCategory) => {
          const currentCategoryId =
            getCategoryId(currentCategory)

          return getCategoryKey(currentCategoryId) !== categoryKey
        }),
      )

      if (getCategoryKey(editingCategory?.id) === categoryKey) {
        setEditingCategory(null)
        setCategoryName('')
        setCategoryNameError('')
      }

      setDeleteSuccessMessage(`Category "${categoryLabel}" was deleted.`)
      setReloadKey((currentKey) => currentKey + 1)
    } catch (deleteRequestError) {
      setDeleteError({
        categoryName: categoryLabel,
        error: deleteRequestError,
      })
    } finally {
      deleteLockRef.current.delete(categoryKey)
      setDeletingCategoryIds((currentIds) => {
        const nextIds = new Set(currentIds)
        nextIds.delete(categoryKey)
        return nextIds
      })
    }
  }

  const hasCategories = categories.length > 0
  const isEditMode = Boolean(editingCategory)

  return (
    <section
      className="management-panel"
      aria-labelledby="category-management-title"
    >
      <div className="page-header">
        <h1 id="category-management-title">Category Management</h1>
        <p className="page-description">
          View categories and manage category names.
        </p>
        <div className="page-actions">
          <Link to="/products" className="button-link">
            Back to products
          </Link>
          <Link to="/management/products" className="button-link">
            Product Management
          </Link>
        </div>
      </div>

      <section
        className="management-form-panel"
        aria-labelledby="category-form-title"
      >
        <div className="section-header">
          <h2 id="category-form-title">
            {isEditMode ? 'Edit category' : 'Create category'}
          </h2>
          <p>
            {isEditMode
              ? 'Update the selected category name.'
              : 'Add a category.'}
          </p>
        </div>

        {successMessage && (
          <SuccessMessage
            id="category-form-success"
            title="Category saved"
            message={successMessage}
          />
        )}

        {formError && (
          <ErrorMessage
            id="category-form-error"
            title={
              isEditMode
                ? 'Category could not be updated'
                : 'Category could not be created'
            }
            error={formError}
            alert
          />
        )}

        <CategoryForm
          mode={isEditMode ? 'edit' : 'create'}
          name={categoryName}
          nameError={categoryNameError}
          isSubmitting={isSubmitting}
          onNameChange={handleCategoryNameChange}
          onSubmit={handleSubmitCategory}
          onCancel={resetForm}
        />
      </section>

      {isLoading && (
        <LoadingState
          title="Loading categories"
          message="Loading management categories."
        />
      )}

      {!isLoading && error && (
        <div className="state-stack">
          <ErrorMessage
            title="Categories could not be loaded"
            error={error}
            alert
          />
          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && (
        <div className="state-stack">
          {deleteSuccessMessage && (
            <SuccessMessage
              id="category-delete-success"
              title="Category deleted"
              message={deleteSuccessMessage}
            />
          )}

          {deleteError && (
            <ErrorMessage
              id="category-delete-error"
              title="Category could not be deleted"
              error={deleteError.error}
              alert
            >
              <p>Delete failed for {deleteError.categoryName}.</p>
            </ErrorMessage>
          )}

          {!hasCategories && (
            <EmptyState
              title="No categories found."
              message="No categories are currently available."
            />
          )}

          {hasCategories && (
            <CategoryTable
              categories={categories}
              editingCategoryId={editingCategory?.id}
              deletingCategoryIds={deletingCategoryIds}
              actionsDisabled={isSubmitting}
              onEdit={handleEditCategory}
              onDelete={handleDeleteCategory}
            />
          )}
        </div>
      )}
    </section>
  )
}

export default CategoryManagementPage
