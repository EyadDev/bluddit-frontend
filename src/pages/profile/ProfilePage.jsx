import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { GetUserComments, GetUserData, GetUserPosts, GetUserVotes, GetUsers } from '../../api/UserAPI'
import { GetPostData } from '../../api/PostAPI'
import { GetCurrentUserId } from '../../api/AuthAPI'
import Button from '../../components/Button'
import PostCard from '../../components/PostCard'
import UserAvatar from '../../components/UserAvatar'
import useUserRecord from '../../hooks/useUserRecord'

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

export default function ProfilePage() {
  const { id: routeParam } = useParams()
  const location = useLocation()
  const myUserId = GetCurrentUserId()

  const [activeTab, setActiveTab] = useState('overview')
  const [shareStatus, setShareStatus] = useState('')
  const [loadedUser, setUser] = useState(null)
  const [resolvedUserId, setResolvedUserId] = useState('')
  const [posts, setPosts] = useState([])
  const [postsError, setPostsError] = useState('')
  const [visiblePosts, setVisiblePosts] = useState(25)
  const [votes, setVotes] = useState([])
  const [commentActivity, setCommentActivity] = useState(null)
  const [commentPostTitles, setCommentPostTitles] = useState({})
  const [votedPosts, setVotedPosts] = useState({})
  const [loadingVotedPosts, setLoadingVotedPosts] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const liveUser = useUserRecord(resolvedUserId)
  const user = liveUser ?? loadedUser
  const activeLabel = TABS.find((tab) => tab.id === activeTab)?.label ?? 'Overview'

  useEffect(() => {
    let ignore = false

    async function loadProfile() {
      setUser(null)
      setPosts([])
      setPostsError('')
      setVisiblePosts(25)
      setVotes([])
      setCommentActivity(null)
      setResolvedUserId('')
      setActiveTab('overview')
      setShareStatus('')
      const target = routeParam || myUserId

      if (!target) {
        setLoading(false)
        setError('Log in to view your profile.')
        return
      }

      setLoading(true)
      setError('')
      setUser(null)
      setPosts([])
      setVotes([])

      // Try loading by ID first; if that fails and we have a route param, look it up by username
      let userData = /^[a-f\d]{24}$/i.test(target) ? await GetUserData(target) : null
      let actualId = userData?.id ?? target

      if (!userData && routeParam) {
        const searchData = await GetUsers()
        const list = Array.isArray(searchData)
          ? searchData
          : (searchData?.result ?? searchData?.users ?? [])
        const match = Array.isArray(list) && list.find(
          (u) => u && String(u.username ?? '').toLowerCase() === String(routeParam).toLowerCase(),
        )
        if (match) {
          userData = match
          actualId = match.id
        }
      }

      if (ignore) return

      if (!userData) {
        setError('Could not load profile from the server.')
        setLoading(false)
        return
      }

      GetUserVotes(actualId).then((votesData) => {
        if (ignore) return
        const rawVotes = Array.isArray(votesData)
          ? votesData
          : (votesData?.result ?? votesData?.votes ?? [])
        setVotes(Array.isArray(rawVotes) ? rawVotes : [])
      })
      const postsData = await GetUserPosts(actualId)

      if (ignore) return

      const rawPosts = Array.isArray(postsData)
        ? postsData
        : (postsData?.result ?? postsData?.posts ?? [])
      const validPosts = Array.isArray(rawPosts) ? rawPosts.filter((post) => post?.id) : []
      if (!postsData) setPostsError('Could not load posts. Please try again.')

      setResolvedUserId(String(actualId))
      setUser(userData)
      setPosts(validPosts)
      setLoading(false)
    }

    loadProfile()

    return () => {
      ignore = true
    }
  }, [routeParam, myUserId, location.key])

  useEffect(() => {
    if (activeTab !== 'comments' || !resolvedUserId) return
    let ignore = false

    async function loadComments() {
      const comments = await GetUserComments(resolvedUserId)
      if (ignore) return
      if (!Array.isArray(comments)) {
        setCommentActivity({ userId: resolvedUserId, error: true })
        return
      }

      setCommentActivity({ userId: resolvedUserId, comments: comments.filter(Boolean) })
    }

    loadComments()
    return () => { ignore = true }
  }, [activeTab, resolvedUserId])

  useEffect(() => {
    if (activeTab !== 'comments' || !commentActivity?.comments || commentActivity.userId !== resolvedUserId) return
    let ignore = false
    async function loadPostTitles() {
      const ids = [...new Set(commentActivity.comments.slice(0, visiblePosts)
        .filter((comment) => comment.postId).map((comment) => comment.postId))]
      for (let i = 0; i < ids.length; i += 10) {
        const batch = await Promise.all(ids.slice(i, i + 10).map(GetPostData))
        if (ignore) return
        const titles = {}
        batch.forEach((post) => { if (post?.id) titles[post.id] = post.title })
        setCommentPostTitles((current) => ({ ...current, ...titles }))
      }
    }
    loadPostTitles()
    return () => { ignore = true }
  }, [activeTab, commentActivity, resolvedUserId, visiblePosts])

  useEffect(() => {
    if (activeTab !== 'upvoted' && activeTab !== 'downvoted') return
    let ignore = false
    async function loadVotedPosts() {
      setLoadingVotedPosts(true)
      const value = activeTab === 'upvoted' ? 1 : -1
      const ids = [...new Set(votes.filter((vote) => vote?.value === value && vote.postId)
        .map((vote) => String(vote.postId)))]
      const loaded = {}
      for (let i = 0; i < ids.length; i += 10) {
        const batch = await Promise.all(ids.slice(i, i + 10).map(GetPostData))
        if (ignore) return
        batch.forEach((post) => { if (post?.id) loaded[String(post.id)] = post })
      }
      if (!ignore) {
        setVotedPosts(loaded)
        setLoadingVotedPosts(false)
      }
    }
    loadVotedPosts()
    return () => { ignore = true }
  }, [activeTab, votes])

  const displayName = user?.username || '---'
  const handle = user?.username ? `u/${user.username}` : '---'
  const biography = user?.biography || ''
  const joinedDate = user?.creationDate || user?.createdAt
  const bludditAge = joinedDate ? new Date(joinedDate).toLocaleDateString() : '---'

  const upvotedVotes = votes.filter((v) => v && v.value > 0)
  const downvotedVotes = votes.filter((v) => v && v.value < 0)

  async function handleShare() {
    try {
      const shareKey = user?.username || resolvedUserId || myUserId
      const url = shareKey
        ? `${window.location.origin}/profile/${encodeURIComponent(shareKey)}`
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
      if (postsError) return <p className="profile-activity__empty" role="alert">{postsError}</p>
      if (posts.length === 0) {
        return <p className="profile-activity__empty">{EMPTY_MESSAGES[activeTab]}</p>
      }
      return <>{posts.slice(0, visiblePosts).map((post) => (
        <PostCard
          key={post.id}
          post={post}
          showBody
          onPostDeleted={(deletedId) =>
            setPosts((currentPosts) =>
              currentPosts.filter((currentPost) => String(currentPost.id) !== String(deletedId)),
            )
          }
        />
      ))}
        {posts.length > visiblePosts && (
          <button className="interactable button" type="button" onClick={() => setVisiblePosts((n) => n + 25)}>
            Load more
          </button>
        )}
      </>
    }

    if (activeTab === 'upvoted' || activeTab === 'downvoted') {
      if (loadingVotedPosts) return <p className="profile-activity__empty">Loading posts...</p>
      const selected = activeTab === 'upvoted' ? upvotedVotes : downvotedVotes
      const ids = [...new Set(selected.filter((vote) => vote.postId).map((vote) => String(vote.postId)))]
      const available = ids.map((id) => votedPosts[id]).filter(Boolean)
      if (!available.length) return <p className="profile-activity__empty">No available posts to show.</p>
      return available.slice(0, visiblePosts).map((post) => <PostCard key={post.id} post={post} showBody />)
    }

    if (activeTab === 'comments') {
      if (!commentActivity || commentActivity.userId !== resolvedUserId) {
        return <p className="profile-activity__empty">Loading comments...</p>
      }
      if (commentActivity.error) {
        return <p className="profile-activity__empty">Could not load comments.</p>
      }
      const { comments } = commentActivity
      if (!comments.length) return <p className="profile-activity__empty">No comments yet.</p>
      return <>{comments.slice(0, visiblePosts).map((comment) => (
        <article className="profile-comment" key={comment.id}>
          <div className="profile-comment__header">
            {comment.postId ? (
              <Link className="profile-comment__context" to={`/post/${encodeURIComponent(comment.postId)}`}>
                {commentPostTitles[comment.postId] || 'View post'}
              </Link>
            ) : <span>Post unavailable</span>}
          </div>
          <p className="profile-comment__body">{comment.content}</p>
        </article>
      ))}
        {comments.length > visiblePosts && (
          <button className="interactable button" type="button" onClick={() => setVisiblePosts((n) => n + 25)}>
            Load more
          </button>
        )}
      </>
    }

    return <p className="profile-activity__empty">{EMPTY_MESSAGES[activeTab]}</p>
  }

  return (
    <div className="page-shell">
      <div className="profile-page">
        <div className="profile-page__layout">
          <div className="profile-main">
            <header className="profile-header">
              <div className="profile-header__avatar">
                <UserAvatar
                  src={user?.profileImage || user?.profileImageUrl}
                  profileId={resolvedUserId}
                  alt={`${displayName} avatar`}
                  preview
                />
              </div>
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
              <div className="profile-card__header">
                <div className="profile-card__avatar">
                  <UserAvatar
                    src={user?.profileImage || user?.profileImageUrl}
                    profileId={resolvedUserId}
                    alt={`${displayName} avatar`}
                    preview
                  />
                </div>
                <h2>{displayName}</h2>
                <p className="profile-card__handle">{handle}</p>
                {biography && <p className="profile-card__bio">{biography}</p>}
                <div className="profile-card__share">
                  <Button text="Share" onClick={handleShare} />
                </div>
              </div>

              <div className="profile-card__stats">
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
