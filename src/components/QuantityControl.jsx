function QuantityControl({
  id,
  label = 'Quantity',
  value,
  onChange,
  min = 1,
  disabled = false,
}) {
  function handleChange(event) {
    const rawValue = event.target.value
    const nextValue = Number(rawValue)

    if (/^\d+$/.test(rawValue) && Number.isFinite(nextValue)) {
      onChange(Math.max(min, nextValue))
    }
  }

  function handleBlur() {
    if (value < min) {
      onChange(min)
    }
  }

  return (
    <div className="quantity-control">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        type="number"
        inputMode="numeric"
        min={min}
        aria-valuemin={min}
        step="1"
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        disabled={disabled}
      />
    </div>
  )
}

export default QuantityControl
