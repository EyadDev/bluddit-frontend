import { Link, useLocation } from 'react-router'
import '../styles/left-sidebar.css'

export default function LeftSidebar() {
  const location = useLocation()// gets our current URL 
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup'

  if (isAuthPage) {
    return null
  }

  return (
    <aside className="left-sidebar" aria-label="Primary navigation">
      <nav className="left-sidebar__section">
        <Link 
          to="/"
          className={`left-sidebar__item${location.pathname === '/' ? ' is-active' : ''}`}
        >
          Home
        </Link>
        <Link
          to="/search?tab=popular"
          className={`left-sidebar__item${location.search === '?tab=popular' ? ' is-active' : ''}`}
        >
          Popular
        </Link>
        <Link
          to="/search"
          className={`left-sidebar__item${location.pathname === '/search' && !location.search ? ' is-active' : ''}`}
        >
          Explore
        </Link>
        <Link to="/community/create" className="left-sidebar__item">
          + Start a community
        </Link>
      </nav>

      <div className="left-sidebar__section">
        <h3 className="left-sidebar__heading">RECENT</h3>
        <p className="left-sidebar__empty">---</p>
      </div>

      <div className="left-sidebar__section">
        <h3 className="left-sidebar__heading">COMMUNITIES</h3>
        <p className="left-sidebar__empty">---</p>
      </div>
    </aside>
  )
}