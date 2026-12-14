export default function MultiRowTextField({ placeholder }) {
  function growToFit(event) {
    const textarea = event.currentTarget
    textarea.style.height = '0px'
    textarea.style.height = `${textarea.scrollHeight}px`
  }

  return (
    <textarea
      placeholder={placeholder}
      aria-label={placeholder}
      className="textfield multirow-textfield"
      rows={5}
      onInput={growToFit}
    />
  )
}
