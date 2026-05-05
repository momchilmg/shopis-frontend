function LoadingState({ message = 'Loading...', title = 'Loading' }) {
  return (
    <section
      className="status-message status-loading"
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-atomic="true"
    >
      <strong>{title}</strong>
      <p>{message}</p>
    </section>
  )
}

export default LoadingState
