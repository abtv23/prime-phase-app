import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, className = '', ...props }, ref) => (
  <div className="field">
    {label && <label className="field__label">{label}</label>}
    <input
      ref={ref}
      className={`field__input${error ? ' field__input--error' : ''} ${className}`}
      {...props}
    />
    {error && <p className="field__error">{error}</p>}
  </div>
))

Input.displayName = 'Input'
export default Input
