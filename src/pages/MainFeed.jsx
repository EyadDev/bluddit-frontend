import { useState } from 'react'
import { Link } from 'react-router'
import PostCard from '../components/PostCard'
import DropDown from '../components/DropDown'
import Button from '../components/Button'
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
    </div>
  )
}