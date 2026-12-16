export default function TextField({ placeholder, className = '', type = 'text', ...props }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      aria-label={placeholder}
      className={`textfield${className ? ` ${className}` : ''}`}
      {...props}
    />
  )
}
