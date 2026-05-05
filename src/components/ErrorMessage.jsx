function getMessage(message, error) {
  if (message) {
    return message
  }

  if (error?.message) {
    return error.message
  }

  return 'The request could not be completed.'
}

function ErrorMessage({
  id,
  title = 'Error',
  message,
  error,
  alert = false,
  children,
}) {
  return (
    <section
      id={id}
      className="status-message status-error"
      role={alert ? 'alert' : 'status'}
      aria-live={alert ? 'assertive' : 'polite'}
      aria-atomic="true"
    >
      <strong>{title}</strong>
      <p>{getMessage(message, error)}</p>
      {children}
    </section>
  )
}

export default ErrorMessage
