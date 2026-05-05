import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCategories } from '../api/categoriesApi.js'
import EmptyState from '../components/EmptyState.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import LoadingState from '../components/LoadingState.jsx'
import PaginationControls from '../components/PaginationControls.jsx'
import ProductForm from '../components/ProductForm.jsx'
import ProductTable from '../components/ProductTable.jsx'
import SuccessMessage from '../components/SuccessMessage.jsx'
import {
  createProduct,
  deleteProduct,
  getProductById,
  getProducts,
  updateProduct,
} from '../api/productsApi.js'
import { hasErrors } from '../common/validation.js'
import { getProductRouteId } from '../common/entityIds.js'
import {
  DEFAULT_PAGE_SIZE,
  createInitialPagination,
  normalizePaginatedResponse,
} from '../common/pagination.js'

const PAGE_SIZE = DEFAULT_PAGE_SIZE
const initialPagination = createInitialPagination(PAGE_SIZE)
const MAX_SAFE_PRICE_CENTS = BigInt(Number.MAX_SAFE_INTEGER)
const CENTS_PER_UNIT = 100n
const maxSafeWholeUnits = MAX_SAFE_PRICE_CENTS / CENTS_PER_UNIT
const maxSafeCents = MAX_SAFE_PRICE_CENTS % CENTS_PER_UNIT
const MAX_SAFE_PRICE = `${maxSafeWholeUnits}.${String(maxSafeCents).padStart(2, '0')}`
const MAX_SAFE_STOCK_QUANTITY = BigInt(Number.MAX_SAFE_INTEGER)

const initialProductForm = {
  name: '',
  description: '',
  price: '',
  stockQuantity: '',
  categoryId: '',
}

const initialProductErrors = {
  name: '',
  description: '',
  price: '',
  stockQuantity: '',
  categoryId: '',
}

function getCategoryOption(category) {
  const categoryId = category?.id ?? category?.categoryId
  const categoryName = typeof category?.name === 'string' ? category.name.trim() : ''

  if (categoryId === undefined || categoryId === null || !categoryName) {
    return null
  }

  return {
    id: String(categoryId),
    name: categoryName,
  }
}

function normalizeCategories(data) {
  if (!Array.isArray(data)) {
    return []
  }

  return data.map(getCategoryOption).filter(Boolean)
}

function getPriceCents(value) {
  const trimmedValue = value.trim()

  if (!/^\d+(\.\d{1,2})?$/.test(trimmedValue)) {
    return null
  }

  const [dollars, cents = ''] = trimmedValue.split('.')
  return BigInt(dollars) * 100n + BigInt(cents.padEnd(2, '0'))
}

function validateProductForm(values, categories) {
  const errors = { ...initialProductErrors }
  const trimmedName = values.name.trim()
  const trimmedDescription = values.description.trim()
  const trimmedPrice = values.price.trim()
  const trimmedStockQuantity = values.stockQuantity.trim()
  const categoryId = Number(values.categoryId)

  if (!trimmedName) {
    errors.name = 'Product name is required.'
  } else if (trimmedName.length > 150) {
    errors.name = 'Product name must be 150 characters or fewer.'
  }

  if (!trimmedDescription) {
    errors.description = 'Product description is required.'
  } else if (trimmedDescription.length > 1000) {
    errors.description = 'Product description must be 1000 characters or fewer.'
  }

  if (!trimmedPrice) {
    errors.price = 'Product price is required.'
  } else {
    const priceCents = getPriceCents(trimmedPrice)

    if (priceCents === null) {
      errors.price = 'Price must be a number with no more than 2 decimal places.'
    } else if (priceCents < 1n) {
      errors.price = 'Price must be at least 0.01.'
    } else if (priceCents > MAX_SAFE_PRICE_CENTS) {
      errors.price = `Price must be ${MAX_SAFE_PRICE} or less.`
    }
  }

  if (!trimmedStockQuantity) {
    errors.stockQuantity = 'Stock quantity is required.'
  } else if (!/^\d+$/.test(trimmedStockQuantity)) {
    errors.stockQuantity = 'Stock quantity must be an integer of 0 or greater.'
  } else if (BigInt(trimmedStockQuantity) > MAX_SAFE_STOCK_QUANTITY) {
    errors.stockQuantity = 'Stock quantity is too large.'
  }

  if (
    !values.categoryId ||
    !Number.isInteger(categoryId) ||
    categoryId <= 0 ||
    !categories.some((category) => category.id === values.categoryId)
  ) {
    errors.categoryId = 'Select a valid category.'
  }

  return errors
}

function productRequestFromValues(values) {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
    price: Number(values.price.trim()),
    stockQuantity: Number(values.stockQuantity.trim()),
    categoryId: Number(values.categoryId),
  }
}

function getProductCategoryId(product) {
  return product?.categoryId ?? product?.category?.id ?? product?.category?.categoryId
}

function hasEditableProductFields(product) {
  return (
    typeof product?.name === 'string' &&
    typeof product?.description === 'string' &&
    product?.price !== undefined &&
    product?.price !== null &&
    product?.stockQuantity !== undefined &&
    product?.stockQuantity !== null &&
    getProductCategoryId(product) !== undefined &&
    getProductCategoryId(product) !== null
  )
}

function productFormFromProduct(product) {
  const categoryId = getProductCategoryId(product)

  return {
    name: product?.name ?? '',
    description: product?.description ?? '',
    price:
      product?.price === undefined || product?.price === null
        ? ''
        : String(product.price),
    stockQuantity:
      product?.stockQuantity === undefined || product?.stockQuantity === null
        ? ''
        : String(product.stockQuantity),
    categoryId: categoryId === undefined || categoryId === null ? '' : String(categoryId),
  }
}

function getProductDisplayName(product) {
  return typeof product?.name === 'string' && product.name.trim()
    ? product.name.trim()
    : 'selected product'
}

function ProductManagementPage() {
  const formRequestIdRef = useRef(0)
  const formSubmitLockRef = useRef(false)
  const deleteLockRef = useRef(new Set())
  const [page, setPage] = useState(1)
  const [productsPage, setProductsPage] = useState(initialPagination)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [categories, setCategories] = useState([])
  const [areCategoriesLoading, setAreCategoriesLoading] = useState(true)
  const [categoryError, setCategoryError] = useState(null)
  const [categoryReloadKey, setCategoryReloadKey] = useState(0)
  const [productForm, setProductForm] = useState(initialProductForm)
  const [productFormErrors, setProductFormErrors] =
    useState(initialProductErrors)
  const [formError, setFormError] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [deletingProductIds, setDeletingProductIds] = useState(new Set())
  const [deleteError, setDeleteError] = useState(null)
  const [deleteSuccessMessage, setDeleteSuccessMessage] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadProducts() {
      setIsLoading(true)
      setError(null)

      try {
        const data = await getProducts(page, PAGE_SIZE)

        if (!ignore) {
          setProductsPage(normalizePaginatedResponse(data, page, PAGE_SIZE))
        }
      } catch (loadError) {
        if (!ignore) {
          setProductsPage(initialPagination)
          setError(loadError)
        }
      } finally {
        if (!ignore) {
          setIsLoading(false)
        }
      }
    }

    loadProducts()

    return () => {
      ignore = true
    }
  }, [page, reloadKey])

  useEffect(() => {
    let ignore = false

    async function loadCategories() {
      setAreCategoriesLoading(true)
      setCategoryError(null)

      try {
        const data = await getCategories()

        if (!ignore) {
          const nextCategories = normalizeCategories(data)
          setCategories(nextCategories)
          setProductForm((currentForm) =>
            nextCategories.some(
              (category) => category.id === currentForm.categoryId,
            )
              ? currentForm
              : { ...currentForm, categoryId: '' },
          )
        }
      } catch (loadError) {
        if (!ignore) {
          setCategories([])
          setProductForm((currentForm) => ({ ...currentForm, categoryId: '' }))
          setCategoryError(loadError)
        }
      } finally {
        if (!ignore) {
          setAreCategoriesLoading(false)
        }
      }
    }

    loadCategories()

    return () => {
      ignore = true
    }
  }, [categoryReloadKey])

  function handleRetry() {
    setDeleteError(null)
    setDeleteSuccessMessage('')
    setReloadKey((currentKey) => currentKey + 1)
  }

  function handlePageChange(nextPage) {
    setPage(nextPage)
  }

  function handleCategoryRetry() {
    setCategoryReloadKey((currentKey) => currentKey + 1)
  }

  function handleProductFieldChange(field, value) {
    formRequestIdRef.current += 1
    setProductForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }))
    setProductFormErrors((currentErrors) => ({
      ...currentErrors,
      [field]: '',
    }))
    setFormError(null)
    setSuccessMessage('')
    setDeleteError(null)
    setDeleteSuccessMessage('')
  }

  async function handleEditProduct(product) {
    const productId = getProductRouteId(product)

    if (!productId) {
      return
    }

    const requestId = formRequestIdRef.current + 1
    formRequestIdRef.current = requestId
    setEditingProduct({ id: productId })
    setProductFormErrors(initialProductErrors)
    setFormError(null)
    setSuccessMessage('')
    setDeleteError(null)
    setDeleteSuccessMessage('')

    if (hasEditableProductFields(product)) {
      setProductForm(productFormFromProduct(product))
      return
    }

    setIsSubmitting(true)

    try {
      const productDetails = await getProductById(productId)

      if (formRequestIdRef.current === requestId) {
        setProductForm(productFormFromProduct(productDetails))
      }
    } catch (loadError) {
      if (formRequestIdRef.current === requestId) {
        setProductForm(productFormFromProduct(product))
        setFormError(loadError)
      }
    } finally {
      if (formRequestIdRef.current === requestId) {
        setIsSubmitting(false)
      }
    }
  }

  function handleCancelEdit() {
    formRequestIdRef.current += 1
    formSubmitLockRef.current = false
    setEditingProduct(null)
    setProductForm(initialProductForm)
    setProductFormErrors(initialProductErrors)
    setFormError(null)
    setSuccessMessage('')
    setDeleteError(null)
    setDeleteSuccessMessage('')
    setIsSubmitting(false)
  }

  async function handleSubmitProduct(event) {
    event.preventDefault()

    if (formSubmitLockRef.current) {
      return
    }

    const nextErrors = validateProductForm(productForm, categories)
    setProductFormErrors(nextErrors)
    setFormError(null)
    setSuccessMessage('')
    setDeleteError(null)
    setDeleteSuccessMessage('')

    if (hasErrors(nextErrors)) {
      return
    }

    const requestId = formRequestIdRef.current + 1
    const productRequest = productRequestFromValues(productForm)
    const isEditMode = Boolean(editingProduct)
    formRequestIdRef.current = requestId
    formSubmitLockRef.current = true
    setIsSubmitting(true)

    try {
      if (isEditMode) {
        await updateProduct(editingProduct.id, productRequest)
      } else {
        await createProduct(productRequest)
      }

      if (formRequestIdRef.current === requestId) {
        if (isEditMode) {
          setProductsPage((currentProductsPage) => ({
            ...currentProductsPage,
            items: currentProductsPage.items.map((product) =>
              getProductRouteId(product) === editingProduct.id
                ? { ...product, ...productRequest }
                : product,
            ),
          }))
          setSuccessMessage('Product was updated.')
        } else {
          setSuccessMessage('Product was created.')
          setPage(1)
        }

        setEditingProduct(null)
        setProductForm(initialProductForm)
        setProductFormErrors(initialProductErrors)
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

  async function handleDeleteProduct(product) {
    const productId = getProductRouteId(product)

    if (!productId || deleteLockRef.current.has(productId)) {
      return
    }

    const productName = getProductDisplayName(product)
    const confirmed = window.confirm(
      `Delete product "${productName}" from the product list?`,
    )

    if (!confirmed) {
      return
    }

    deleteLockRef.current.add(productId)
    setDeleteError(null)
    setDeleteSuccessMessage('')
    setFormError(null)
    setSuccessMessage('')
    setDeletingProductIds((currentIds) => {
      const nextIds = new Set(currentIds)
      nextIds.add(productId)
      return nextIds
    })

    try {
      await deleteProduct(productId)

      setProductsPage((currentProductsPage) => ({
        ...currentProductsPage,
        items: currentProductsPage.items.filter(
          (currentProduct) => getProductRouteId(currentProduct) !== productId,
        ),
      }))

      if (editingProduct?.id === productId) {
        setEditingProduct(null)
        setProductForm(initialProductForm)
        setProductFormErrors(initialProductErrors)
      }

      setDeleteSuccessMessage(
        `Product "${productName}" was removed from the product list.`,
      )
      setReloadKey((currentKey) => currentKey + 1)
    } catch (deleteRequestError) {
      setDeleteError({
        productName,
        error: deleteRequestError,
      })
    } finally {
      deleteLockRef.current.delete(productId)
      setDeletingProductIds((currentIds) => {
        const nextIds = new Set(currentIds)
        nextIds.delete(productId)
        return nextIds
      })
    }
  }

  const hasProducts = productsPage.items.length > 0
  const hasPagination = productsPage.totalCount > 0 || productsPage.totalPages > 1
  const hasCategories = categories.length > 0
  const isEditMode = Boolean(editingProduct)
  const canSubmitProduct =
    hasCategories && !areCategoriesLoading && !categoryError && !isSubmitting

  return (
    <section
      className="management-panel"
      aria-labelledby="product-management-title"
    >
      <div className="page-header">
        <h1 id="product-management-title">Product Management</h1>
        <p className="page-description">
          Manage products.
        </p>
        <div className="page-actions">
          <Link to="/management/categories" className="button-link">
            Category Management
          </Link>
          <Link to="/products" className="button-link">
            Back to products
          </Link>
        </div>
      </div>

      <section
        className="management-form-panel"
        aria-labelledby="product-form-title"
      >
        <div className="section-header">
          <h2 id="product-form-title">
            {isEditMode ? 'Edit product' : 'Create product'}
          </h2>
          <p>
            {isEditMode
              ? 'Update the selected products.'
              : 'Create products.'}
          </p>
        </div>

        {successMessage && (
          <SuccessMessage
            id="product-create-success"
            title="Product saved"
            message={successMessage}
          />
        )}

        {formError && (
          <ErrorMessage
            id="product-form-error"
            title={
              isEditMode
                ? 'Product could not be updated'
                : 'Product could not be created'
            }
            error={formError}
            alert
          />
        )}

        {areCategoriesLoading && (
          <LoadingState
            title="Loading categories"
            message="Loading category options for product assignment."
          />
        )}

        {!areCategoriesLoading && categoryError && (
          <div className="state-stack">
            <ErrorMessage
              title="Categories could not be loaded"
              error={categoryError}
              alert
            />
            <button type="button" onClick={handleCategoryRetry}>
              Retry
            </button>
          </div>
        )}

        {!areCategoriesLoading && !categoryError && !hasCategories && (
          <EmptyState
            title="No categories found."
            message="The server returned no categories for product assignment."
          />
        )}

        <ProductForm
          mode={isEditMode ? 'edit' : 'create'}
          values={productForm}
          errors={productFormErrors}
          categories={categories}
          isSubmitting={isSubmitting}
          canSubmit={canSubmitProduct}
          onFieldChange={handleProductFieldChange}
          onSubmit={handleSubmitProduct}
          onCancel={handleCancelEdit}
        />
      </section>

      {isLoading && (
        <LoadingState
          title="Loading products"
          message="Loading products for management."
        />
      )}

      {!isLoading && error && (
        <div className="state-stack">
          <ErrorMessage
            title="Products could not be loaded"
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
              id="product-delete-success"
              title="Product removed"
              message={deleteSuccessMessage}
            />
          )}

          {deleteError && (
            <ErrorMessage
              id="product-delete-error"
              title="Product could not be deleted"
              error={deleteError.error}
              alert
            >
              <p>Delete failed for {deleteError.productName}.</p>
            </ErrorMessage>
          )}

          {!hasProducts && (
            <EmptyState
              title={
                hasPagination
                  ? 'No products on this page.'
                  : 'No products found.'
              }
              message={
                hasPagination
                  ? 'Use pagination controls to return to another product page.'
                  : 'The server returned an empty product list.'
              }
            />
          )}

          {hasProducts && (
            <ProductTable
              products={productsPage.items}
              editingProductId={editingProduct?.id}
              deletingProductIds={deletingProductIds}
              actionsDisabled={isSubmitting}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
            />
          )}

          {(hasProducts || hasPagination) && (
            <PaginationControls
              page={productsPage.page}
              pageSize={productsPage.pageSize}
              totalCount={productsPage.totalCount}
              totalPages={productsPage.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      )}
    </section>
  )
}

export default ProductManagementPage
