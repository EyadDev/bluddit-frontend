import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import UserAvatar from './UserAvatar'
import usePointerGlow from '../hooks/usePointerGlow'
import '../styles/profile-menu.css'

export default function ProfileMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)
  const navigate = useNavigate()
  const { surfaceRef, glowRef, handlePointerMove, handlePointerLeave } = usePointerGlow(4)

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

  function handleSignOut() {
    setIsOpen(false)
    navigate('/login')
  }

  return (
    <div ref={menuRef} className="profile-menu">
      <div
        ref={surfaceRef}
        className="profile-menu__avatar-stage"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <span ref={glowRef} className="profile-menu__glow" aria-hidden="true" />
        <button
          className="profile-menu__trigger"
          type="button"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-label="Open profile menu"
          onClick={() => setIsOpen((current) => !current)}
        >
          <UserAvatar alt="Your profile" />
        </button>
      </div>

      {isOpen && (
        <div className="profile-menu__dropdown" role="menu" aria-label="Profile menu">
          <div className="profile-menu__header">
            <strong>u/default-user</strong>
            <span>Your account and communities</span>
          </div>

          <Link
            className="profile-menu__item"
            role="menuitem"
            to="/profile"
            onClick={() => setIsOpen(false)}
          >
            My communities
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