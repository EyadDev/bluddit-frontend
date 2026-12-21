import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { GetCommunities } from '../api/CommunityAPI'
import '../styles/left-sidebar.css'

export default function LeftSidebar() {
  const location = useLocation()
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup'

  const [recentCommunities, setRecentCommunities] = useState([])
  const [communities, setCommunities] = useState([])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('recentCommunities') || '[]')
      setRecentCommunities(Array.isArray(saved) ? saved : [])
    } catch {
      setRecentCommunities([])
    }
  }, [location.pathname])

  useEffect(() => {
    let ignore = false

    async function loadCommunities() {
      const data = await GetCommunities()
      if (ignore || !data) return

      const list = Array.isArray(data)
        ? data
        : (data.result ?? data.communities ?? [])
      setCommunities(list)
    }

    loadCommunities()

    return () => {
      ignore = true
    }
  }, [])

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
          to="/search"
          className={`left-sidebar__item${location.pathname === '/search' ? ' is-active' : ''}`}
        >
          Explore
        </Link>
        <Link to="/community/create" className="left-sidebar__item">
          + Start a community
        </Link>
      </nav>

      <div className="left-sidebar__section">
        <h3 className="left-sidebar__heading">RECENT</h3>
        {recentCommunities.length === 0 ? (
          <p className="left-sidebar__empty">---</p>
        ) : (
          recentCommunities.map((community) => (
            <Link
              key={community.id}
              to={`/community/${community.id}`}
              className={`left-sidebar__item${location.pathname === `/community/${community.id}` ? ' is-active' : ''}`}
            >
              b/{community.name}
            </Link>
          ))
        )}
      </div>

      <div className="left-sidebar__section">
        <h3 className="left-sidebar__heading">COMMUNITIES</h3>
        {communities.length === 0 ? (
          <p className="left-sidebar__empty">---</p>
        ) : (
          communities.map((community) => (
            <Link
              key={community.id}
              to={`/community/${community.id}`}
              className={`left-sidebar__item${location.pathname === `/community/${community.id}` ? ' is-active' : ''}`}
            >
              b/{community.name}
            </Link>
          ))
        )}
      </div>
    </aside>
  )
}