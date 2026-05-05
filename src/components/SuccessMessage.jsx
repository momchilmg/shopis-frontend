function SuccessMessage({ id, title = 'Success', message }) {
  return (
    <section
      id={id}
      className="status-message status-success"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <strong>{title}</strong>
      {message && <p>{message}</p>}
    </section>
  )
}

export default SuccessMessage
