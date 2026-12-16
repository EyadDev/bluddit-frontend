export default function MultiRowTextField({ placeholder, className = '', rows = 5, onInput, ...props }) {
  function growToFit(event) {
    const textarea = event.currentTarget
    textarea.style.height = '0px'
    textarea.style.height = `${textarea.scrollHeight}px`
    onInput?.(event)
  }

  return (
    <textarea
      placeholder={placeholder}
      aria-label={placeholder}
      className={`textfield multirow-textfield${className ? ` ${className}` : ''}`}
      rows={rows}
      {...props}
      onInput={growToFit}
    />
  )
}
