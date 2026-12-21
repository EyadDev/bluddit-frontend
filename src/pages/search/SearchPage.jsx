import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { GetCommunities } from '../../api/CommunityAPI'
import { GetUsers } from '../../api/UserAPI'
import CommunityAvatar from '../../components/CommunityAvatar'
import userImage from '../../assets/profile.png'
import '../../styles/community.css'
import '../../styles/Search.css'

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const activeTab = searchParams.get('tab') || 'all'

  const [communities, setCommunities] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadSearchData() {
      setLoading(true)
      setError('')

      const [communitiesData, usersData] = await Promise.all([
        GetCommunities(),
        GetUsers(),
      ])

      if (ignore) return

      if (!communitiesData && !usersData) {
        setError('Could not load communities or users from the server.')
      } else {
        const communityList = Array.isArray(communitiesData)
          ? communitiesData
          : (communitiesData?.result ?? communitiesData?.communities ?? [])
        const userList = Array.isArray(usersData)
          ? usersData
          : (usersData?.result ?? usersData?.users ?? [])

        setCommunities(communityList)
        setUsers(userList)
      }

      setLoading(false)
    }

    loadSearchData()

    return () => {
      ignore = true
    }
  }, [])

  function handleTabChange(nextTab) {
    const nextParams = {}
    if (query) nextParams.q = query
    if (nextTab !== 'all') nextParams.tab = nextTab
    setSearchParams(nextParams)
  }

  function handleVisitCommunity(community) {
    try {
      const existing = JSON.parse(localStorage.getItem('recentCommunities') || '[]')
      const filtered = existing.filter((c) => c.id !== community.id)
      const updated = [{ id: community.id, name: community.name }, ...filtered].slice(0, 5)
      localStorage.setItem('recentCommunities', JSON.stringify(updated))
    } catch {
      // Ignore storage errors
    }
  }

  const normalized = query.trim().toLowerCase()

  const matchingCommunities = normalized
    ? communities.filter(
        (c) =>
          c.name?.toLowerCase().includes(normalized) ||
          c.description?.toLowerCase().includes(normalized)
      )
    : communities

  const matchingUsers = normalized
    ? users.filter(
        (u) =>
          u.username?.toLowerCase().includes(normalized) ||
          (u.bio || u.biography)?.toLowerCase().includes(normalized)
      )
    : users

  return (
    <div className="page-shell search-page">
      <div className="search-page__container">
        <div className="search-page__header">
          <div className="search-page__tabs" role="tablist">
            <button
              type="button"
              className={`interactable button${activeTab === 'all' ? ' is-selected' : ''}`}
              onClick={() => handleTabChange('all')}
            >
              Explore All
            </button>
            <button
              type="button"
              className={`interactable button${activeTab === 'communities' ? ' is-selected' : ''}`}
              onClick={() => handleTabChange('communities')}
            >
              Communities ({matchingCommunities.length})
            </button>
            <button
              type="button"
              className={`interactable button${activeTab === 'users' ? ' is-selected' : ''}`}
              onClick={() => handleTabChange('users')}
            >
              Users ({matchingUsers.length})
            </button>
          </div>
        </div>

        {loading && <p className="search-page__empty">Loading...</p>}
        {!loading && error && <p className="search-page__empty">{error}</p>}

        {!loading && !error && (activeTab === 'all' || activeTab === 'communities') && (
          <section className="search-page__section" aria-label="Communities">
            <h2 className="search-page__section-title">
              {normalized ? `Communities matching "${query}"` : 'Explore Communities'}
            </h2>

            {matchingCommunities.length === 0 ? (
              <p className="search-page__empty">No matching communities found.</p>
            ) : (
              <div className="search-page__communities">
                {matchingCommunities.map((community) => (
                  <Link
                    key={community.id}
                    to={`/community/${community.id}`}
                    className="search-community-card"
                    onClick={() => handleVisitCommunity(community)}
                  >
                    <CommunityAvatar src={community.profileImageUrl} />
                    <div className="search-community-card__info">
                      <h3>b/{community.name}</h3>
                      <p>{community.description}</p>
                      {community.members !== undefined && (
                        <span>{community.members} members</span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {!loading && !error && (activeTab === 'all' || activeTab === 'users') && (
          <section className="search-page__section" aria-label="Users">
            <h2 className="search-page__section-title">
              {normalized ? `Users matching "${query}"` : 'Explore Users'}
            </h2>

            {matchingUsers.length === 0 ? (
              <p className="search-page__empty">No matching users found.</p>
            ) : (
              <div className="search-page__communities">
                {matchingUsers.map((user) => {
                  const bio = user.bio || user.biography
                  return (
                    <Link
                      key={user.id}
                      to={`/profile/${user.id}`}
                      className="search-community-card"
                    >
                      <img className="avatar user-avatar" src={user.profileImage || userImage} alt="" />
                      <div className="search-community-card__info">
                        <h3>u/{user.username}</h3>
                        {bio && <p>{bio}</p>}
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
