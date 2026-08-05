function AdminPagination({
  page,
  pageSize,
  loading,
  pagination,
  onPageChange,
  onPageSizeChange,
  className = '',
}) {
  const totalPages = pagination?.totalPages ?? 1
  const canPrev = pagination ? pagination.hasPrev : page > 1
  const canNext = pagination ? pagination.hasNext : false

  return (
    <div className={`admin-pagination-bar ${className}`.trim()}>
      <div className="admin-pagination-stepper">
        <button
          type="button"
          className="admin-icon-btn"
          aria-label="Previous page"
          disabled={loading || !canPrev}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          ‹
        </button>
        <span className="admin-pagination-label">
          Page <strong>{page}</strong> of {totalPages}
          {pagination != null ? (
            <>
              {' '}
              · <strong>{pagination.total}</strong> total
            </>
          ) : null}
        </span>
        <button
          type="button"
          className="admin-icon-btn"
          aria-label="Next page"
          disabled={loading || !canNext}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        >
          ›
        </button>
      </div>
      <div className="admin-pagination-fields">
        <label className="admin-pagination-inline">
          Go to
          <input
            className="admin-input admin-input-compact"
            type="number"
            min={1}
            max={totalPages || 9999}
            value={page}
            onChange={(e) => onPageChange(Math.max(1, Number(e.target.value) || 1))}
          />
        </label>
        <label className="admin-pagination-inline">
          Per page
          <select
            className="admin-select"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {[5, 10, 20, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}

export default AdminPagination
