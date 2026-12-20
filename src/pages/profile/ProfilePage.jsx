import { useState } from 'react'
import { Link } from 'react-router'
import Button from '../../components/Button'
import UserAvatar from '../../components/UserAvatar'
import useProfileAssets from '../../hooks/useProfileAssets'

const PROFILE = {
  username: '---',
  displayName: '---',
  followers: '---',
  bludditAge: '---',
  activeIn: '---',
}

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'posts', label: 'Posts' },
  { id: 'comments', label: 'Comments' },
  { id: 'saved', label: 'Saved' },
  { id: 'upvoted', label: 'Upvoted' },
  { id: 'downvoted', label: 'Downvoted' },
]

const EMPTY_MESSAGES = {
  overview: 'No activity yet.',
  posts: "You haven't posted anything yet.",
  comments: "You haven't commented yet.",
  saved: "You haven't saved anything yet.",
  upvoted: "You haven't upvoted anything yet.",
  downvoted: "You haven't downvoted anything yet.",
}

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [shareStatus, setShareStatus] = useState('')
  const { avatar, banner } = useProfileAssets()
  const settingsPath = '/profile/settings?tab=profile'
  const activeLabel = TABS.find((tab) => tab.id === activeTab)?.label ?? 'Overview'

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/profile`)
      setShareStatus('Profile link copied.')
    } catch {
      setShareStatus('Could not copy the link.')
    }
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
                <UserAvatar src={avatar || undefined} alt={`${PROFILE.username} avatar`} />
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
              </Link>
              <div>
                <h1>{PROFILE.displayName}</h1>
                <p className="profile-header__handle">{PROFILE.username}</p>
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
              <Link className="interactable button profile-actions__create" to="/post/create">
                <span aria-hidden="true">+</span>
                Create Post
              </Link>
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
              <p className="profile-activity__empty">{EMPTY_MESSAGES[activeTab]}</p>
            </div>
          </div>

          <aside className="profile-sidebar">
            <section className="profile-card" aria-label={`About ${PROFILE.displayName}`}>
              <Link
                className={`profile-card__banner${banner ? ' has-image' : ''}`}
                to={settingsPath}
                aria-label="Change profile banner"
                style={banner ? { backgroundImage: `url("${banner}")` } : undefined}
              >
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
              </Link>

              <div className="profile-card__header">
                <Link
                  className="profile-card__avatar"
                  to={settingsPath}
                  aria-label="Change profile picture"
                >
                  <UserAvatar src={avatar || undefined} alt={`${PROFILE.username} avatar`} />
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
                </Link>
                <h2>{PROFILE.displayName}</h2>
                <p className="profile-card__handle">{PROFILE.username}</p>
                <div className="profile-card__share">
                  <Button text="Share" onClick={handleShare} />
                </div>
              </div>

              <div className="profile-card__stats">
                <div className="profile-stat profile-stat--wide">
                  <span className="profile-stat__value">{PROFILE.followers}</span>
                  <span className="profile-stat__label">followers</span>
                </div>
                <div className="profile-stat">
                  <span className="profile-stat__value">---</span>
                  <span className="profile-stat__label">Karma</span>
                </div>
                <div className="profile-stat">
                  <span className="profile-stat__value">---</span>
                  <span className="profile-stat__label">Contributions</span>
                </div>
                <div className="profile-stat">
                  <span className="profile-stat__value profile-stat__value--text">
                    {PROFILE.bludditAge}
                  </span>
                  <span className="profile-stat__label">Bluddit age</span>
                </div>
                <div className="profile-stat">
                  <span className="profile-stat__value profile-stat__value--text">
                    {PROFILE.activeIn}
                  </span>
                  <span className="profile-stat__label">Active in</span>
                </div>
              </div>

              <section className="profile-card__section">
                <h2>Achievements</h2>
                <p className="profile-achievements__text">---</p>
              </section>

              <section className="profile-card__section">
                <h2>Settings</h2>
                <div className="profile-settings-row">
                  <div>
                    <strong className="profile-settings-row__title">Profile</strong>
                    <span className="profile-settings-row__subtitle">
                      Customize your profile
                    </span>
                  </div>
                  <Link
                    className="interactable button profile-settings-row__button"
                    to={settingsPath}
                  >
                    Update
                  </Link>
                </div>
              </section>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
