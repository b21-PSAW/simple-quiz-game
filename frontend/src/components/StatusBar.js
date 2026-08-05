function StatusBar({ status, onClose }) {
  if (!status) {
    return null
  }

  return (
    <div className={`status-bar status-${status.type}`}>
      <span>{status.text}</span>
      <button className="status-close" onClick={onClose} aria-label="Close status">
        x
      </button>
    </div>
  )
}

export default StatusBar
