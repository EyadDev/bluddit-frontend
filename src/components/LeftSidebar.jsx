import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { GetCommunities } from '../api/CommunityAPI'
import useAuthUserId from '../hooks/useAuthUserId'
import useUserRecord from '../hooks/useUserRecord'
import { GetUserData } from '../api/UserAPI'
import '../styles/left-sidebar.css'

export default function LeftSidebar() {
  const location = useLocation()
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup'

  const [recentCommunities, setRecentCommunities] = useState([])
  const [communityList, setCommunityList] = useState(null)
  const [accountLoadFailure, setAccountLoadFailure] = useState(null)
  const userId = useAuthUserId()
  const user = useUserRecord(userId)
  const memberships = Array.isArray(user?.communityMemberships) ? user.communityMemberships : []
  const joinedIds = new Set(memberships.map((membership) => String(membership.communityId)))
  const communities = communityList?.userId === userId
    ? communityList.items.filter((community) =>
        joinedIds.has(String(community.id)) || String(community.ownerId) === String(userId),
      )
    : []

  useEffect(() => {
    if (!userId) return
    let ignore = false
    GetUserData(userId).then((data) => {
      if (!ignore) setAccountLoadFailure(data ? null : userId)
    })
    return () => { ignore = true }
  }, [userId, location.pathname])

  useEffect(() => {
    function handleRecentChange() {
      try {
        const saved = JSON.parse(localStorage.getItem('recentCommunities') || '[]')
        setRecentCommunities(Array.isArray(saved) ? saved : [])
      } catch {
        setRecentCommunities([])
      }
    }
    window.addEventListener('recent-communities-changed', handleRecentChange)
    return () => window.removeEventListener('recent-communities-changed', handleRecentChange)
  }, [])

  // RECENT: all recently visited communities (joined or not)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('recentCommunities') || '[]')
      setRecentCommunities(Array.isArray(saved) ? saved : [])
    } catch {
      setRecentCommunities([])
    }
  }, [location.pathname])

  // only communities the user is part of
  useEffect(() => {
    let ignore = false

    async function loadCommunities() {
      const data = await GetCommunities()
      if (ignore) return
      const list = Array.isArray(data) ? data : data?.result ?? data?.communities
      setCommunityList({
        userId,
        items: Array.isArray(list) ? list.filter((community) => community?.id) : [],
        error: !Array.isArray(list),
      })
    }

    if (userId) loadCommunities()

    return () => {
      ignore = true
    }
  }, [location.pathname, userId])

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
        <Link to="/post/create" className="left-sidebar__item">
          + Create post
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
        {!userId ? (
          <p className="left-sidebar__empty">Log in to see your communities.</p>
        ) : accountLoadFailure === userId ? (
          <p className="left-sidebar__empty">Could not load your account.</p>
        ) : communityList?.userId === userId && communityList.error ? (
          <p className="left-sidebar__empty">Could not load communities.</p>
        ) : communityList?.userId !== userId || !user ? (
          <p className="left-sidebar__empty">Loading communities...</p>
        ) : communities.length === 0 ? (
          <p className="left-sidebar__empty">No joined communities yet.</p>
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
