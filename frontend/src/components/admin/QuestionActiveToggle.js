function QuestionActiveToggle({ question, disabled, onToggle }) {
  const active = Boolean(question.active)
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-busy={disabled}
      className={`admin-toggle ${active ? 'admin-toggle--on' : 'admin-toggle--off'}`}
      disabled={disabled}
      onClick={() => onToggle(question)}
      title={active ? 'Deactivate' : 'Activate'}
    >
      <span className="admin-toggle-track">
        <span className="admin-toggle-knob" />
      </span>
      <span className="admin-toggle-text">{active ? 'On' : 'Off'}</span>
    </button>
  )
}

export default QuestionActiveToggle
