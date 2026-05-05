function PaginationControls({ page, pageSize, totalCount, totalPages, onPageChange }) {
  const isFirstPage = page <= 1
  const isLastPage = totalPages <= 0 || page >= totalPages
  const startItem = totalCount === 0 ? 0 : (page - 1) * pageSize + 1
  const endItem = Math.min(page * pageSize, totalCount)

  return (
    <nav className="pagination-controls" aria-label="Product pagination">
      <p className="pagination-summary" aria-live="polite">
        Page {page} of {Math.max(totalPages, 1)}. Showing {startItem}-{endItem} of {totalCount} products.
      </p>
      <div className="pagination-actions">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={isFirstPage}
          aria-label={`Previous page, go to page ${Math.max(page - 1, 1)}`}
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={isLastPage}
          aria-label={`Next page, go to page ${Math.min(page + 1, Math.max(totalPages, 1))}`}
        >
          Next
        </button>
      </div>
    </nav>
  )
}

export default PaginationControls
