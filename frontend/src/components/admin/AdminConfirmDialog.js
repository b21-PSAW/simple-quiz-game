function AdminConfirmDialog({
  open,
  title,
  children,
  confirmLabel = 'OK',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  busy = false,
  titleId = 'admin-confirm-title',
}) {
  if (!open) {
    return null
  }

  return (
    <div
      className="admin-confirm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="admin-confirm-panel">
        <h3 id={titleId} className="admin-confirm-panel-title">
          {title}
        </h3>
        <div className="admin-confirm-panel-body">{children}</div>
        <div className="admin-confirm-panel-actions">
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            onClick={onCancel}
            disabled={busy}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className="admin-btn"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? '…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AdminConfirmDialog
