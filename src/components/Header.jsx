import { Link } from 'react-router'
import ProfileMenu from './ProfileMenu'

export default function Header() {
  return (
    <header className="site-header">
      <div className="site-header__brand">
        <Link to="/">
          <h1>bluddit</h1>
        </Link>
      </div>
      <div className="site-header__actions">
        <ProfileMenu />
      </div>
    </header>
  )
}