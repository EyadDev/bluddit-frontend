import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import CommunityAvatar from './CommunityAvatar'
import '../styles/left-sidebar.css'

const MOCK_JOINED_COMMUNITIES = [ 
  { id: '1', name: 'default' },
]

export default function LeftSidebar() {
  const location = useLocation()// gets our current URL 
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup'

  //read recently visted communities from local storage(where do we store them?)
  const [recentCommunities] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('recentCommunities') || '[]')
    } catch {
      return []
    }
  })

  // Filter out communities the user already joined so to show unjoined ones only
  const joinedIds = new Set(MOCK_JOINED_COMMUNITIES.map((c) => c.id))
  const unjoinedRecent = recentCommunities.filter((c) => !joinedIds.has(c.id))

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
        {unjoinedRecent.length === 0 ? (
          <p className="left-sidebar__empty">No recently visited communities</p>
        ) : (
          unjoinedRecent.map((community) => (
            <Link
              key={community.id}
              to={`/community/${community.id}`}
              className="left-sidebar__item left-sidebar__community"
            >
              <CommunityAvatar />
              <span>b/{community.name}</span>
            </Link>
          ))
        )}
      </div>

      <div className="left-sidebar__section">
        <h3 className="left-sidebar__heading">COMMUNITIES</h3>
        {MOCK_JOINED_COMMUNITIES.length === 0 ? (
          <p className="left-sidebar__empty">None joined yet</p>
        ) : (
          MOCK_JOINED_COMMUNITIES.map((community) => (
            <Link
              key={community.id}
              to={`/community/${community.id}`}
              className="left-sidebar__item left-sidebar__community"
            >
              <CommunityAvatar />
              <span>b/{community.name}</span>
            </Link>
          ))
        )}
      </div>
    </aside>
  )
}