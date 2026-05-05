import { formatCurrency } from '../common/formatters.js'
import { getProductId, getProductRouteId } from '../common/entityIds.js'

function isMissingValue(value) {
  return value === null || value === undefined || value === ''
}

function formatStock(stockQuantity) {
  if (isMissingValue(stockQuantity)) {
    return 'Not returned'
  }

  const stock = Number(stockQuantity)

  if (!Number.isFinite(stock)) {
    return 'Not returned'
  }

  return stock > 0 ? `${stock} available` : 'Out of stock'
}

function ProductTable({
  products,
  editingProductId,
  deletingProductIds = new Set(),
  actionsDisabled = false,
  onEdit,
  onDelete,
}) {
  const pendingDeleteIds =
    deletingProductIds && typeof deletingProductIds.has === 'function'
      ? deletingProductIds
      : new Set()

  return (
    <div className="management-table-wrap">
      <table className="management-table">
        <caption>Product management list</caption>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Name</th>
            <th scope="col">Price</th>
            <th scope="col">Stock</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product, index) => {
            const normalizedProduct =
              product && typeof product === 'object' ? product : {}
            const productId = getProductId(normalizedProduct)
            const productRouteId = getProductRouteId(normalizedProduct)
            const isDeletePending = pendingDeleteIds.has(productRouteId)
            const productName = normalizedProduct.name ?? 'Not returned'
            const productLabel =
              productName === 'Not returned'
                ? `product ${productRouteId ?? productId ?? index + 1}`
                : productName
            const editLabel =
              productRouteId === editingProductId
                ? `Editing ${productLabel}`
                : `Edit ${productLabel}`
            const deleteLabel = isDeletePending
              ? `Deleting ${productLabel} from products`
              : `Delete ${productLabel} from products`

            return (
              <tr key={productId ?? `${productName}-${index}`}>
                <td data-label="ID">{productId ?? 'Not returned'}</td>
                <td data-label="Name">{productName}</td>
                <td data-label="Price">{formatCurrency(normalizedProduct.price, 'Not returned')}</td>
                <td data-label="Stock">{formatStock(normalizedProduct.stockQuantity)}</td>
                <td data-label="Actions">
                  <div className="management-actions">
                    <button
                      type="button"
                      onClick={() => onEdit(normalizedProduct)}
                      aria-label={editLabel}
                      disabled={
                        actionsDisabled ||
                        isDeletePending ||
                        !productRouteId ||
                        typeof onEdit !== 'function'
                      }
                    >
                      {productRouteId === editingProductId ? 'Editing' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(normalizedProduct)}
                      aria-label={deleteLabel}
                      disabled={
                        actionsDisabled ||
                        isDeletePending ||
                        !productRouteId ||
                        typeof onDelete !== 'function'
                      }
                    >
                      {isDeletePending ? 'Deleting...' : 'Delete product'}
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default ProductTable
