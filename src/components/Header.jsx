import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import ProfileMenu from './ProfileMenu'
import TextField from './TextField'
import '../styles/header.css'

export default function Header() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const isAuthPage = pathname === '/login' || pathname === '/signup'
  const isLoggedIn = Boolean(sessionStorage.getItem('authToken'))

  function handleSearch(event) {
    event.preventDefault()
    const trimmedQuery = query.trim()
    navigate(trimmedQuery ? `/search?q=${encodeURIComponent(trimmedQuery)}` : '/search')
  }

  return (
    <header className="site-header">
      <div className="site-header__brand">
        <Link to="/">
          <h1>bluddit</h1>
        </Link>
      </div>

      {!isAuthPage && (
        <>
          <form
            className="site-header__search"
            role="search"
            aria-label="Search Bluddit"
            onSubmit={handleSearch}
          >
            <svg
              className="site-header__search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <TextField
              className="site-header__search-input"
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Bluddit"
              aria-label="Search Bluddit"
            />
          </form>

          <div className="site-header__actions">
            {isLoggedIn ? (
              <>
                <Link className="site-header__create" to="/post/create">
                  <span className="site-header__create-plus" aria-hidden="true">
                    +
                  </span>
                  Create
                </Link>
                <ProfileMenu />
              </>
            ) : (
              <>
                <Link className="site-header__auth-link" to="/login">
                  Login
                </Link>
                <Link className="site-header__auth-link site-header__auth-link--signup" to="/signup">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </>
      )}
    </header>
  )
}