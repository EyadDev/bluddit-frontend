// Login page - validates credentials and logs in through the auth API
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Login } from '../../api/AuthAPI'
import AuthCard from '../../components/AuthCard'
import Button from '../../components/Button'
import TextField from '../../components/TextField'

export default function LoginPage() {
  const navigate = useNavigate()
  // Login form fields and feedback messages
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  // Validate the form, log in through the API, then open the main feed
  async function handleSubmit(event) {
    event.preventDefault()
    setStatus('')

    if (!username.trim() || !password) {
      setError('Please enter both your username and password.')
      return
    }

    setError('')
    setStatus('Logging in...')
    sessionStorage.removeItem('authToken')
    await Login(username.trim(), password)

    if (!sessionStorage.getItem('authToken')) {
      setStatus('')
      setError('Invalid username or password.')
      return
    }

    setStatus(`Logged in as ${username.trim()}.`)
    navigate('/', { replace: true })
  }

  return (
    <AuthCard
      headingId="login-heading"
      title="Welcome back"
      subtitle="Log in to continue to bluddit."
      footer={
        <>
          New to bluddit? <Link to="/signup">Create an account</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="login-username">
            Username
          </label>
          <TextField
            id="login-username"
            className="auth-form__input"
            type="text"
            name="username"
            placeholder="u/username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </div>

        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="login-password">
            Password
          </label>
          <TextField
            id="login-password"
            className="auth-form__input"
            type="password"
            name="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        {error && (
          <p className="auth-form__error" role="alert">
            {error}
          </p>
        )}

        {status && (
          <p className="auth-form__status" role="status">
            {status}
          </p>
        )}

        <Button text="Log in" type="submit" />
      </form>
    </AuthCard>
  )
}