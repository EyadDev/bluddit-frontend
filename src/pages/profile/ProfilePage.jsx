import { useState } from 'react'
import { Link } from 'react-router'
import Button from '../../components/Button'
import PostActions from '../../components/PostActions'
import PostCard from '../../components/PostCard'
import UserAvatar from '../../components/UserAvatar'
import useProfileAssets from '../../hooks/useProfileAssets'

const PROFILE = {
  username: 'u/default-user',
  displayName: 'Default User',
  followers: 0,
  bludditAge: 'New account',
  activeIn: 'b/default',
}

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'posts', label: 'Posts' },
  { id: 'comments', label: 'Comments' },
  { id: 'saved', label: 'Saved' },
  { id: 'upvoted', label: 'Upvoted' },
  { id: 'downvoted', label: 'Downvoted' },
]

const PROFILE_POSTS = [
  {
    id: 'profile-post-1',
    author: PROFILE.username,
    createdAt: '2026-12-04T19:20:00+02:00',
    timeSincePosted: '4 days ago',
    title: 'What is the one small feature that made you love a website?',
    positiveVotes: 48,
    negativeVotes: 2,
    replyCount: 12,
  },
  {
    id: 'profile-post-2',
    author: PROFILE.username,
    createdAt: '2026-11-27T14:05:00+02:00',
    timeSincePosted: '11 days ago',
    title: 'I finally shipped my first React project — here is what I learned',
    positiveVotes: 126,
    negativeVotes: 4,
    replyCount: 23,
  },
]

const PROFILE_COMMENTS = [
  {
    id: 'profile-comment-1',
    community: 'b/default',
    thread: 'Whenever I talk',
    createdAt: '2026-12-06T21:40:00+02:00',
    timeSincePosted: '2 days ago',
    body: 'The trick is to rehearse the first ten seconds out loud. Once the opening sentence is automatic, the rest usually follows.',
    positiveVotes: 17,
    negativeVotes: 1,
    replyCount: 3,
  },
  {
    id: 'profile-comment-2',
    community: 'b/computerscience',
    thread: 'How do you debug a layout that only breaks on mobile?',
    createdAt: '2026-12-01T10:15:00+02:00',
    timeSincePosted: '1 week ago',
    body: 'Start with the smallest viewport, then add one breakpoint at a time. Most of the time it is a fixed width hiding in a flex child.',
    positiveVotes: 31,
    negativeVotes: 0,
    replyCount: 6,
  },
]

const SAVED_POSTS = [
  {
    id: 'saved-post-1',
    author: 'u/page_turner',
    createdAt: '2026-11-29T09:30:00+02:00',
    timeSincePosted: '1 week ago',
    title: 'What has everyone been reading lately?',
    positiveVotes: 31,
    negativeVotes: 0,
    replyCount: 5,
  },
]

const UPVOTED_POSTS = [
  {
    id: 'upvoted-post-1',
    author: 'u/graph_explorer',
    createdAt: '2026-11-30T14:15:00+02:00',
    timeSincePosted: '1 week ago',
    title: 'Visualizing Dijkstra vs A* on weighted grids',
    positiveVotes: 210,
    negativeVotes: 4,
    replyCount: 18,
  },
]

const toPostActivity = (post) => ({
  type: 'post',
  id: post.id,
  createdAt: post.createdAt,
  post,
})

const toCommentActivity = (comment) => ({
  type: 'comment',
  id: comment.id,
  createdAt: comment.createdAt,
  comment,
})

const ACTIVITY_BY_TAB = {
  overview: [
    ...PROFILE_POSTS.map(toPostActivity),
    ...PROFILE_COMMENTS.map(toCommentActivity),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  posts: PROFILE_POSTS.map(toPostActivity),
  comments: PROFILE_COMMENTS.map(toCommentActivity),
  saved: SAVED_POSTS.map(toPostActivity),
  upvoted: UPVOTED_POSTS.map(toPostActivity),
  downvoted: [],
}

const EMPTY_MESSAGES = {
  overview: 'No activity yet.',
  posts: "You haven't posted anything yet.",
  comments: "You haven't commented yet.",
  saved: "You haven't saved anything yet.",
  upvoted: "You haven't upvoted anything yet.",
  downvoted: "You haven't downvoted anything yet.",
}

const KARMA = [...PROFILE_POSTS, ...PROFILE_COMMENTS].reduce(
  (total, item) => total + item.positiveVotes - item.negativeVotes,
  0,
)

const ACHIEVEMENTS = ['★', '✦', '◆']

function ProfileComment({ comment, avatar }) {
  return (
    <article className="profile-comment">
      <header className="profile-comment__header">
        <span className="profile-comment__avatar">
          <UserAvatar src={avatar || undefined} alt={`${PROFILE.username} avatar`} />
        </span>
        <p className="profile-comment__context">
          <span>{comment.community}</span>
          <span aria-hidden="true"> · </span>
          <span>{comment.thread}</span>
        </p>
      </header>

      <p className="profile-comment__byline">
        <strong>{PROFILE.username}</strong> commented {comment.timeSincePosted}
      </p>

      <p className="profile-comment__body">{comment.body}</p>

      <div className="profile-comment__actions">
        <PostActions
          positiveVotes={comment.positiveVotes}
          negativeVotes={comment.negativeVotes}
          replyCount={comment.replyCount}
        />
      </div>
    </article>
  )
}

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [shareStatus, setShareStatus] = useState('')
  const { avatar, banner } = useProfileAssets()
  const settingsPath = '/profile/settings?tab=profile'

  const activity = ACTIVITY_BY_TAB[activeTab]
  const activeLabel = TABS.find((tab) => tab.id === activeTab)?.label ?? 'Overview'
  const contributions = PROFILE_POSTS.length + PROFILE_COMMENTS.length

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
              {activity.length === 0 ? (
                <p className="profile-activity__empty">{EMPTY_MESSAGES[activeTab]}</p>
              ) : (
                activity.map((item) =>
                  item.type === 'post' ? (
                    <PostCard key={item.id} post={item.post} />
                  ) : (
                   <ProfileComment key={item.id} comment={item.comment} avatar={avatar} />
                  ),
                )
              )}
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
                  <span className="profile-stat__value">{KARMA}</span>
                  <span className="profile-stat__label">Karma</span>
                </div>
                <div className="profile-stat">
                  <span className="profile-stat__value">{contributions}</span>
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
                <div className="profile-achievements">
                  {ACHIEVEMENTS.map((achievement) => (
                    <span key={achievement} className="profile-achievement" aria-hidden="true">
                      {achievement}
                    </span>
                  ))}
                </div>
                <p className="profile-achievements__text">
                  First Post, Helpful Neighbour, and 1 more
                </p>
                <p className="profile-achievements__footer">3 unlocked</p>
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