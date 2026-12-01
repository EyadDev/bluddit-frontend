export default function Button({text , onClick , type}) {
  return (
    <button className="interactable button"
            onClick={onClick}// adds onClick listener of parent component 
            type={type}// appreantly if left empty, the default type is "submit" which can cause issues if the button is inside a form
    > 
      {text}
    </button>
  )
}
