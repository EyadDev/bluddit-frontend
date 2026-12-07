import { useState } from 'react'
import { Link } from 'react-router'
import PostCard from '../components/PostCard'
import DropDown from '../components/DropDown'
import Button from '../components/Button'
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
  {
    id: 'recent-website-feature',
    community: 'b/default',
    time: '3 days ago',
    title: 'What is the one small feature that made you love a website?',
    upvotes: 48,
    comments: 12,
  },
  {
    id: 'recent-first-react',
    community: 'b/computerscience',
    time: '4 days ago',
    title: 'I finally shipped my first React project — here is what I learned',
    upvotes: 126,
    comments: 23,
  },
  {
    id: 'recent-window-view',
    community: 'b/default',
    time: '5 days ago',
    title: 'Show us the view from your window today',
    upvotes: 92,
    comments: 16,
  },
]

const POSTS_PER_PAGE = 3

export default function MainFeed() {
  const [sortBy, setSortBy] = useState('New')
  const [currentPage, setCurrentPage] = useState(1)

  // Toggle to [] to test the empty-communities view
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

  // 3. Slice into pages
  const totalPages = Math.max(1, Math.ceil(sortedPosts.length / POSTS_PER_PAGE))
  const startIndex = (currentPage - 1) * POSTS_PER_PAGE
  const paginatedPosts = sortedPosts.slice(startIndex, startIndex + POSTS_PER_PAGE)

  function handleSortChange(e) {
    setSortBy(e.target.value)
    setCurrentPage(1)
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
              {paginatedPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </section>

            {totalPages > 1 && (
              <div className="main-feed__pagination">
                <Button
                  text="Previous"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                />
                <span>
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  text="Next"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                />
              </div>
            )}
          </>
        )}
      </div>

      <aside className="main-feed-rail" aria-label="Recent posts">
        <section className="rail-card">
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
      </aside>
    </div>
  )
}