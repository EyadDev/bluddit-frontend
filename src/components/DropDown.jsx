export default function DropDown({options}) {
  return (
    <select className="interactable dropdown"> 
      {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
    </select>
  )
}
