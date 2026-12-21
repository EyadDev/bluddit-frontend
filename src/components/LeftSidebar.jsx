import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { GetCommunities } from '../api/CommunityAPI'
import '../styles/left-sidebar.css'

function getLoggedInUserId() {
  try {
    const token = sessionStorage.getItem('authToken')
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(
      atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '='))
    )
    const key = Object.keys(payload).find((name) => /nameidentifier|nameid/i.test(name))
    return key ? payload[key] : ''
  } catch {
    return ''
  }
}

function getJoinedCommunityIds() {
  try {
    const saved = JSON.parse(localStorage.getItem('joinedCommunities') || '[]')
    return Array.isArray(saved) ? saved.map(String) : []
  } catch {
    return []
  }
}

export default function LeftSidebar() {
  const location = useLocation()
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup'

  const [recentCommunities, setRecentCommunities] = useState([])
  const [communities, setCommunities] = useState([])

  // RECENT: all recently visited communities (joined or not)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('recentCommunities') || '[]')
      setRecentCommunities(Array.isArray(saved) ? saved : [])
    } catch {
      setRecentCommunities([])
    }
  }, [location.pathname])

  // COMMUNITIES: only communities the user is part of
  useEffect(() => {
    let ignore = false

    async function loadCommunities() {
      const userId = getLoggedInUserId()
      const joinedIds = getJoinedCommunityIds()

      const data = await GetCommunities()
      if (ignore || !data) return

      const list = Array.isArray(data)
        ? data
        : (data.result ?? data.communities ?? [])

      const memberCommunities = list.filter((community) => {
        if (community.isMember || community.joined) return true
        if (userId && Array.isArray(community.members)) {
          return community.members.some((m) => String(m?.id ?? m) === String(userId))
        }
        return joinedIds.includes(String(community.id))
      })

      setCommunities(memberCommunities)
    }

    loadCommunities()

    return () => {
      ignore = true
    }
  }, [location.pathname])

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