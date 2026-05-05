function EmptyState({ title = 'No results', message, children }) {
  return (
    <section
      className="status-message status-empty"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-label={title}
    >
      <strong>{title}</strong>
      {message && <p>{message}</p>}
      {children && <div className="status-actions">{children}</div>}
    </section>
  )
}

export default EmptyState
