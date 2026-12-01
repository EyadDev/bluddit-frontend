export default function TextField({placeholder}) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      aria-label={placeholder}
      className="interactable textfield"
    />
  )
}
