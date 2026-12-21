import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import UserAvatar from './UserAvatar'
import { GetCurrentUserId } from '../api/AuthAPI'
import { GetUserData } from '../api/UserAPI'
import '../styles/profile-menu.css'

export default function ProfileMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser] = useState(null)
  const menuRef = useRef(null)
  const navigate = useNavigate()
  const userId = GetCurrentUserId()

  useEffect(() => {
    if (!isOpen || !userId) return
    let ignore = false
    GetUserData(userId).then((data) => { if (!ignore) setUser(data) })
    return () => { ignore = true }
  }, [isOpen, userId])

  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  // Clear the login token before sending the user back to the login page
  function handleSignOut() {
    setIsOpen(false)
    sessionStorage.removeItem('authToken')
    navigate('/login')
  }

  return (
    <div ref={menuRef} className="profile-menu">
      <div className="profile-menu__avatar-stage">
        <button
          className="profile-menu__trigger"
          type="button"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-label="Open profile menu"
          onClick={() => setIsOpen((current) => !current)}
        >
          <UserAvatar alt="Your profile" src={user?.profileImage} />
        </button>
      </div>

      {isOpen && (
        <div className="profile-menu__dropdown" role="menu" aria-label="Profile menu">
          <Link
            className="profile-menu__header"
            to={userId ? `/profile/${encodeURIComponent(userId)}` : '/profile'}
            role="menuitem"
            onClick={() => setIsOpen(false)}
          >
            <strong>{user?.username || 'Your profile'}</strong>
            <span>Your account and communities</span>
          </Link>

          <Link
            className="profile-menu__item"
            role="menuitem"
            to="/profile/settings"
            onClick={() => setIsOpen(false)}
          >
            Profile settings
          </Link>

          <button
            className="profile-menu__item profile-menu__item--signout"
            type="button"
            role="menuitem"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
