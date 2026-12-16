import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import PostCard from '../components/PostCard'
import DropDown from '../components/DropDown'
import CommunityAvatar from '../components/CommunityAvatar'
import banner from '../assets/banner.png'
import '../styles/community.css'
import '../styles/main-feed.css'

const MOCK_JOINED_COMMUNITIES = [
  { id: '1', name: 'default' },
  { id: '2', name: 'computerscience' },
]

const MOCK_FEED_POSTS = [
  {
    id: 'sunset',
    communityId: '1',
    communityName: 'default',
    author: 'u/skywatcher',
    createdAt: '2026-12-01T16:15:00+02:00',
    timeSincePosted: '2 hours ago',
    title: 'The sunset over the valley was incredible tonight',
    image: banner,
    imageAlt: 'Community banner landscape',
    positiveVotes: 124,
    negativeVotes: 3,
  },
  {
    id: 'small-joys',
    communityId: '1',
    communityName: 'default',
    author: 'u/curious-crow',
    createdAt: '2026-12-01T13:15:00+02:00',
    timeSincePosted: '5 hours ago',
    title: 'What is one small thing that made your day better?',
    positiveVotes: 86,
    negativeVotes: 1,
  },
  {
    id: 'algo-notes',
    communityId: '2',
    communityName: 'computerscience',
    author: 'u/graph_explorer',
    createdAt: '2026-11-30T14:15:00+02:00',
    timeSincePosted: 'Yesterday',
    title: 'Visualizing Dijkstra vs A* on weighted grids',
    positiveVotes: 210,
    negativeVotes: 4,
  },
  {
    id: 'reading-list',
    communityId: '1',
    communityName: 'default',
    author: 'u/page_turner',
    createdAt: '2026-11-29T09:30:00+02:00',
    timeSincePosted: '2 days ago',
    title: 'What has everyone been reading lately?',
    positiveVotes: 31,
    negativeVotes: 0,
  },
  {
    id: 'mobile-debug',
    communityId: '2',
    communityName: 'computerscience',
    author: 'u/css_gremlin',
    createdAt: '2026-11-29T08:10:00+02:00',
    timeSincePosted: '2 days ago',
    title: 'How do you debug a layout that only breaks on mobile?',
    positiveVotes: 64,
    negativeVotes: 2,
  },
  {
    id: 'website-feature',
    communityId: '1',
    communityName: 'default',
    author: 'u/ui_tinkerer',
    createdAt: '2026-11-28T19:20:00+02:00',
    timeSincePosted: '3 days ago',
    title: 'What is the one small feature that made you love a website?',
    positiveVotes: 48,
    negativeVotes: 2,
  },
  {
    id: 'first-react',
    communityId: '2',
    communityName: 'computerscience',
    author: 'u/state_machine',
    createdAt: '2026-11-27T14:05:00+02:00',
    timeSincePosted: '4 days ago',
    title: 'I finally shipped my first React project — here is what I learned',
    positiveVotes: 126,
    negativeVotes: 4,
  },
  {
    id: 'window-view',
    communityId: '1',
    communityName: 'default',
    author: 'u/morning_coffee',
    createdAt: '2026-11-26T11:00:00+02:00',
    timeSincePosted: '5 days ago',
    title: 'Show us the view from your window today',
    positiveVotes: 92,
    negativeVotes: 1,
  },
]

const MOCK_RECENT_POSTS = [
  {
    id: 'recent-sunset',
    community: 'b/default',
    time: '2 hours ago',
    title: 'The sunset over the valley was incredible tonight',
    upvotes: 121,
    comments: 18,
  },
  {
    id: 'recent-small-joys',
    community: 'b/default',
    time: '5 hours ago',
    title: 'What is one small thing that made your day better?',
    upvotes: 85,
    comments: 12,
  },
  {
    id: 'recent-algo-notes',
    community: 'b/computerscience',
    time: 'Yesterday',
    title: 'Visualizing Dijkstra vs A* on weighted grids',
    upvotes: 206,
    comments: 24,
  },
  {
    id: 'recent-reading-list',
    community: 'b/default',
    time: '2 days ago',
    title: 'What has everyone been reading lately?',
    upvotes: 31,
    comments: 9,
  },
  {
    id: 'recent-mobile-debug',
    community: 'b/computerscience',
    time: '2 days ago',
    title: 'How do you debug a layout that only breaks on mobile?',
    upvotes: 64,
    comments: 21,
  },
]

const POSTS_PER_BATCH = 4

export default function MainFeed() {
  const [sortBy, setSortBy] = useState('New')
  const [visibleCount, setVisibleCount] = useState(POSTS_PER_BATCH)
  const loaderRef = useRef(null)

  const joinedCommunities = MOCK_JOINED_COMMUNITIES

  // 1. Keep only posts from communities the user is part of
  const joinedIds = new Set(joinedCommunities.map((c) => c.id))
  const feedPosts = MOCK_FEED_POSTS.filter((post) => joinedIds.has(post.communityId))

  // 2. Sort a shallow copy based on DropDown selection
  const sortedPosts = [...feedPosts].sort((a, b) => {
    if (sortBy === 'Top') {
      return b.positiveVotes - b.negativeVotes - (a.positiveVotes - a.negativeVotes)
    }
    if (sortBy === 'Old') {
      return new Date(a.createdAt) - new Date(b.createdAt)
    }
    return new Date(b.createdAt) - new Date(a.createdAt)
  })

  // 3. Slice up to current infinite-scroll count
  const visiblePosts = sortedPosts.slice(0, visibleCount)
  const hasMore = visibleCount < sortedPosts.length

  useEffect(() => {
    const sentinel = loaderRef.current
    if (!sentinel || !hasMore) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + POSTS_PER_BATCH, sortedPosts.length))
        }
      },
      { rootMargin: '200px' },
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, sortedPosts.length])

  function handleSortChange(e) {
    setSortBy(e.target.value)
    setVisibleCount(POSTS_PER_BATCH)
  }

  return (
    <div className="page-shell main-feed-shell">
      <div className="main-feed">
        {joinedCommunities.length === 0 ? (
          <div className="main-feed__empty">
            <h2>You aren't part of any communities yet</h2>
            <p>Explore communities to join and fill your feed with posts.</p>
            <Link to="/search" className="interactable button main-feed__empty-link">
              Search Communities
            </Link>
          </div>
        ) : (
          <>
            <div className="main-feed__controls">
              <span className="main-feed__label">Sort by:</span>
              <DropDown
                options={['New', 'Top', 'Old']}
                value={sortBy}
                onChange={handleSortChange}
              />
            </div>

            <section className="community-feed" aria-label="Main feed posts">
              {visiblePosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </section>

            <div ref={loaderRef} className="main-feed__sentinel" aria-live="polite">
              {hasMore ? 'Loading more posts...' : "You're all caught up."}
            </div>
          </>
        )}
      </div>

      <aside className="main-feed-rail" aria-label="Sidebar widgets">
        <section className="rail-card" aria-label="Recent posts">
          <header className="rail-card__header">
            <h2>Recent posts</h2>
          </header>

          <div className="rail-card__list">
            {MOCK_RECENT_POSTS.map((post) => (
              <article className="rail-post" key={post.id}>
                <div className="rail-post__meta">
                  <CommunityAvatar />
                  <span className="rail-post__community">{post.community}</span>
                  <span className="rail-post__time">· {post.time}</span>
                </div>
                <p className="rail-post__title">{post.title}</p>
                <p className="rail-post__stats">
                  {post.upvotes} upvotes · {post.comments} comments
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="rail-card rail-ad" aria-label="Sponsored">
          <header className="rail-card__header rail-ad__header">
            <h2>Promoted · DownloadMoreRAM</h2>
            <a
              href="https://downloadmoreram.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open ↗
            </a>
          </header>

          <iframe
            src="https://downloadmoreram.com/"
            title="Download More RAM Advertisement"
            className="rail-ad__iframe"
            loading="lazy"
          />
        </section>
      </aside>
    </div>
  )
}