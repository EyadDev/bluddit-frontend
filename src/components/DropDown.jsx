export default function DropDown({ options, ariaLabel }) {
  return (
    <select className="interactable dropdown" aria-label={ariaLabel}>
      {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
    </select>
  )
}
