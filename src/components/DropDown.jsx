export default function DropDown({options,value,onChange,ariaLabel}) {// added value and onChange
  return (
    <select className="interactable dropdown"
            aria-label={ariaLabel}
            value={value} // sets value currently selected and onChange calls onChange of parent component
            onChange={onChange}> {/*uses the onChange of the parent component */}
      {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
    </select>
  )
}
