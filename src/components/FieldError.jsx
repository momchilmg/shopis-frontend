function FieldError({ id, message }) {
  if (!message) {
    return null
  }

  return (
    <p id={id} className="field-error" role="alert">
      <span className="field-error-label">Input error:</span> {message}
    </p>
  )
}

export default FieldError
