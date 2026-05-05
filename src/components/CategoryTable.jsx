import { getCategoryId, getCategoryKey } from '../common/entityIds.js'

function CategoryTable({
  categories,
  editingCategoryId,
  deletingCategoryIds = new Set(),
  actionsDisabled = false,
  onEdit,
  onDelete,
}) {
  return (
    <div className="management-table-wrap">
      <table className="management-table">
        <caption>Management category list</caption>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Name</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => {
            const categoryId = getCategoryId(category)
            const categoryKey = getCategoryKey(categoryId)
            const categoryLabel = category.name || `category ${categoryKey}`
            const isEditing = categoryId === editingCategoryId
            const isDeleting = deletingCategoryIds.has(categoryKey)
            const editLabel = isEditing
              ? `Editing ${categoryLabel}`
              : `Edit ${categoryLabel}`
            const deleteLabel = isDeleting
              ? `Deleting ${categoryLabel}`
              : `Delete ${categoryLabel}`

            return (
              <tr key={categoryId ?? category.name}>
                <td data-label="ID">{categoryId ?? 'Not returned'}</td>
                <td data-label="Name">{category.name}</td>
                <td data-label="Actions">
                  <div className="management-actions">
                    <button
                      type="button"
                      onClick={() => onEdit(category)}
                      aria-label={editLabel}
                      disabled={
                        actionsDisabled ||
                        categoryId === undefined ||
                        categoryId === null
                      }
                    >
                      {categoryId === editingCategoryId ? 'Editing' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(category)}
                      aria-label={deleteLabel}
                      disabled={
                        actionsDisabled ||
                        isDeleting ||
                        categoryId === undefined ||
                        categoryId === null
                      }
                    >
                      {isDeleting ? 'Deleting...' : 'Delete'}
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

export default CategoryTable
