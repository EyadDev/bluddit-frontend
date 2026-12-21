// Sign-up page - validates the form and registers through the user API
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Register } from '../../api/UserAPI'
import AuthCard from '../../components/AuthCard'
import Button from '../../components/Button'
import TextField from '../../components/TextField'

const emptyForm = {
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
}

function validate(form) {
  const errors = {}
  const username = form.username.trim()
  const email = form.email.trim()

  if (!username) {
    errors.username = 'Username is required.'
  } else if (username.length < 3 || username.length > 20) {
    errors.username = 'Username must be between 3 and 20 characters.'
  }

  if (!email) {
    errors.email = 'Email is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!form.password) {
    errors.password = 'Password is required.'
  } else if (form.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = 'Please re-enter your password.'
  } else if (form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}

export default function SignupPage() {
  const navigate = useNavigate()
  // Sign-up form fields, validation errors, and feedback
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    setErrors((currentErrors) => ({ ...currentErrors, [name]: undefined }))
    setStatus('')
  }

  // Validate the form, register through the API, then open the main feed
  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(form)

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setStatus('')
      return
    }

    setErrors({})
    setStatus('Creating account...')
    sessionStorage.removeItem('authToken')
    await Register(form.username.trim(), form.password)

    if (!sessionStorage.getItem('authToken')) {
      setStatus('Could not create your account.')
      return
    }

    setStatus(`Account created for ${form.username.trim()}.`)
    navigate('/', { replace: true })
  }

  return (
    <AuthCard
      headingId="signup-heading"
      title="Create your account"
      subtitle="Join bluddit and start sharing with your communities."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="signup-username">
            Username
          </label>
          <TextField
            id="signup-username"
            className="auth-form__input"
            type="text"
            name="username"
            placeholder="u/username"
            autoComplete="username"
            aria-invalid={errors.username ? 'true' : undefined}
            aria-describedby={errors.username ? 'signup-username-error' : undefined}
            value={form.username}
            onChange={handleChange}
          />
          {errors.username && (
            <p className="auth-form__error" id="signup-username-error" role="alert">
              {errors.username}
            </p>
          )}
        </div>

        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="signup-email">
            Email
          </label>
          <TextField
            id="signup-email"
            className="auth-form__input"
            type="email"
            name="email"
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={errors.email ? 'signup-email-error' : undefined}
            value={form.email}
            onChange={handleChange}
          />
          {errors.email && (
            <p className="auth-form__error" id="signup-email-error" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="signup-password">
            Password
          </label>
          <TextField
            id="signup-password"
            className="auth-form__input"
            type="password"
            name="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            aria-invalid={errors.password ? 'true' : undefined}
            aria-describedby={errors.password ? 'signup-password-error' : undefined}
            value={form.password}
            onChange={handleChange}
          />
          {errors.password && (
            <p className="auth-form__error" id="signup-password-error" role="alert">
              {errors.password}
            </p>
          )}
        </div>

        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="signup-confirm-password">
            Re-enter password
          </label>
          <TextField
            id="signup-confirm-password"
            className="auth-form__input"
            type="password"
            name="confirmPassword"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            aria-invalid={errors.confirmPassword ? 'true' : undefined}
            aria-describedby={
              errors.confirmPassword ? 'signup-confirm-password-error' : undefined
            }
            value={form.confirmPassword}
            onChange={handleChange}
          />
          {errors.confirmPassword && (
            <p className="auth-form__error" id="signup-confirm-password-error" role="alert">
              {errors.confirmPassword}
            </p>
          )}
        </div>

        {status && (
          <p className="auth-form__status" role="status">
            {status}
          </p>
        )}

        <Button text="Sign up" type="submit" />
      </form>
    </AuthCard>
  )
}