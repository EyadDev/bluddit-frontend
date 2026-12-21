import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { GetUserData, GetUserPosts, GetUserVotes } from '../../api/UserAPI'
import Button from '../../components/Button'
import PostCard from '../../components/PostCard'
import UserAvatar from '../../components/UserAvatar'
import useProfileAssets from '../../hooks/useProfileAssets'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'posts', label: 'Posts' },
  { id: 'comments', label: 'Comments' },
  { id: 'upvoted', label: 'Upvoted' },
  { id: 'downvoted', label: 'Downvoted' },
]

const EMPTY_MESSAGES = {
  overview: 'No activity yet.',
  posts: "You haven't posted anything yet.",
  comments: "You haven't commented yet.",
  upvoted: "You haven't upvoted anything yet.",
  downvoted: "You haven't downvoted anything yet.",
}

// Read the logged-in user's ID from the JWT stored in sessionStorage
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

export default function ProfilePage() {
  const { id: routeUserId } = useParams()
  const myUserId = getLoggedInUserId()
  const targetUserId = routeUserId || myUserId
  const isOwnProfile = !routeUserId || String(routeUserId) === String(myUserId)

  const [activeTab, setActiveTab] = useState('overview')
  const [shareStatus, setShareStatus] = useState('')
  const [user, setUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [votes, setVotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const { avatar, banner } = useProfileAssets()
  const settingsPath = '/profile/settings?tab=profile'
  const activeLabel = TABS.find((tab) => tab.id === activeTab)?.label ?? 'Overview'

  useEffect(() => {
    let ignore = false

    async function loadProfile() {
      if (!targetUserId) {
        setLoading(false)
        setError('Log in to view your profile.')
        return
      }

      setLoading(true)
      setError('')

      const [userData, postsData, votesData] = await Promise.all([
        GetUserData(targetUserId),
        GetUserPosts(targetUserId),
        GetUserVotes(targetUserId),
      ])

      if (ignore) return

      if (!userData) {
        setError('Could not load profile from the server.')
      } else {
        setUser(userData)
        setPosts(
          Array.isArray(postsData) ? postsData : (postsData?.result ?? postsData?.posts ?? [])
        )
        setVotes(
          Array.isArray(votesData) ? votesData : (votesData?.result ?? votesData?.votes ?? [])
        )
      }

      setLoading(false)
    }

    loadProfile()

    return () => {
      ignore = true
    }
  }, [targetUserId])

  const displayName = user?.username || '---'
  const handle = user?.username ? `u/${user.username}` : '---'
  const biography = user?.biography || ''
  const joinedDate = user?.creationDate || user?.createdAt
  const bludditAge = joinedDate ? new Date(joinedDate).toLocaleDateString() : '---'

  const upvotedVotes = votes.filter((v) => v.value > 0)
  const downvotedVotes = votes.filter((v) => v.value < 0)

  async function handleShare() {
    try {
      const url = targetUserId
        ? `${window.location.origin}/profile/${targetUserId}`
        : `${window.location.origin}/profile`
      await navigator.clipboard.writeText(url)
      setShareStatus('Profile link copied.')
    } catch {
      setShareStatus('Could not copy the link.')
    }
  }

  function renderTabContent() {
    if (loading) {
      return <p className="profile-activity__empty">Loading profile...</p>
    }

    if (error) {
      return <p className="profile-activity__empty">{error}</p>
    }

    if (activeTab === 'overview' || activeTab === 'posts') {
      if (posts.length === 0) {
        return <p className="profile-activity__empty">{EMPTY_MESSAGES[activeTab]}</p>
      }
      return posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onPostDeleted={(deletedId) =>
            setPosts((currentPosts) =>
              currentPosts.filter((currentPost) => String(currentPost.id) !== String(deletedId)),
            )
          }
        />
      ))
    }

    if (activeTab === 'upvoted') {
      if (upvotedVotes.length === 0) {
        return <p className="profile-activity__empty">{EMPTY_MESSAGES.upvoted}</p>
      }
      return upvotedVotes.map((vote) => (
        <Link key={vote.id ?? vote.postId} to={`/post/${vote.postId}`} className="profile-activity__item">
          Upvoted post #{vote.postId}
        </Link>
      ))
    }

    if (activeTab === 'downvoted') {
      if (downvotedVotes.length === 0) {
        return <p className="profile-activity__empty">{EMPTY_MESSAGES.downvoted}</p>
      }
      return downvotedVotes.map((vote) => (
        <Link key={vote.id ?? vote.postId} to={`/post/${vote.postId}`} className="profile-activity__item">
          Downvoted post #{vote.postId}
        </Link>
      ))
    }

    return <p className="profile-activity__empty">{EMPTY_MESSAGES[activeTab]}</p>
  }

  return (
    <div className="page-shell">
      <div className="profile-page">
        <div className="profile-page__layout">
          <div className="profile-main">
            <header className="profile-header">
              <Link
                className="profile-header__avatar"
                to={settingsPath}
                aria-label="Change profile picture"
              >
                <UserAvatar src={isOwnProfile ? avatar || undefined : undefined} alt={`${displayName} avatar`} />
                {isOwnProfile && (
                  <span className="profile-header__avatar-badge" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 7h3l2-2h6l2 2h3v12H4V7Z" />
                      <circle cx="12" cy="13" r="3.5" />
                    </svg>
                  </span>
                )}
              </Link>
              <div>
                <h1>{displayName}</h1>
                <p className="profile-header__handle">{handle}</p>
              </div>
            </header>

            <nav className="profile-tabs" role="tablist" aria-label="Profile sections">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  id={`profile-tab-${tab.id}`}
                  className={`profile-tabs__tab${activeTab === tab.id ? ' is-active' : ''}`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls="profile-panel"
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className="profile-filter">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
                <circle cx="12" cy="12" r="2.5" />
              </svg>
              <span>
                Showing {activeTab === 'overview' ? 'all content' : activeLabel.toLowerCase()}
              </span>
            </div>

            <div className="profile-actions">
              {isOwnProfile && (
                <Link className="interactable button profile-actions__create" to="/post/create">
                  <span aria-hidden="true">+</span>
                  Create Post
                </Link>
              )}
              <button
                className="profile-actions__share"
                type="button"
                aria-label="Share profile"
                onClick={handleShare}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <path d="m8.6 10.7 6.8-4M8.6 13.3l6.8 4" />
                </svg>
              </button>
              {shareStatus && (
                <p className="profile-actions__status" role="status">
                  {shareStatus}
                </p>
              )}
            </div>

            <div
              id="profile-panel"
              className="profile-activity"
              role="tabpanel"
              aria-labelledby={`profile-tab-${activeTab}`}
            >
              {renderTabContent()}
            </div>
          </div>

          <aside className="profile-sidebar">
            <section className="profile-card" aria-label={`About ${displayName}`}>
              <Link
                className={`profile-card__banner${isOwnProfile && banner ? ' has-image' : ''}`}
                to={settingsPath}
                aria-label="Change profile banner"
                style={isOwnProfile && banner ? { backgroundImage: `url("${banner}")` } : undefined}
              >
                {isOwnProfile && (
                  <span className="profile-card__banner-edit" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 20h4L20 8l-4-4L4 16v4Z" />
                    </svg>
                  </span>
                )}
              </Link>

              <div className="profile-card__header">
                <Link
                  className="profile-card__avatar"
                  to={settingsPath}
                  aria-label="Change profile picture"
                >
                  <UserAvatar src={isOwnProfile ? avatar || undefined : undefined} alt={`${displayName} avatar`} />
                  {isOwnProfile && (
                    <span className="profile-card__avatar-badge" aria-hidden="true">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M4 7h3l2-2h6l2 2h3v12H4V7Z" />
                        <circle cx="12" cy="13" r="3.5" />
                      </svg>
                    </span>
                  )}
                </Link>
                <h2>{displayName}</h2>
                <p className="profile-card__handle">{handle}</p>
                {biography && <p className="profile-card__bio">{biography}</p>}
                <div className="profile-card__share">
                  <Button text="Share" onClick={handleShare} />
                </div>
              </div>

              <div className="profile-card__stats">
                <div className="profile-stat profile-stat--wide">
                  <span className="profile-stat__value">---</span>
                  <span className="profile-stat__label">followers</span>
                </div>
                <div className="profile-stat">
                  <span className="profile-stat__value">---</span>
                  <span className="profile-stat__label">Karma</span>
                </div>
                <div className="profile-stat">
                  <span className="profile-stat__value">{posts.length}</span>
                  <span className="profile-stat__label">Contributions</span>
                </div>
                <div className="profile-stat">
                  <span className="profile-stat__value profile-stat__value--text">
                    {bludditAge}
                  </span>
                  <span className="profile-stat__label">Bluddit age</span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}