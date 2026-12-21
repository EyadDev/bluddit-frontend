import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { GetPosts } from '../api/PostAPI'
import DropDown from '../components/DropDown'
import PostCard from '../components/PostCard'
import '../styles/main-feed.css'

const ADS = [
  {
    name: 'DownloadMoreRAM',
    url: 'https://downloadmoreram.com/',
  },
  {
    name: 'Save Walt',
    url: 'https://save-walt.onrender.com/',
  },
  {
    name: 'Spinning Rat',
    url: 'https://spinningrat.online/',
  },
  {
    name: 'Endless Horse',
    url: 'https://endless.horse/',
  },
  {
    name: 'Cat Bounce',
    url: 'https://cat-bounce.com/',
  },
  {
    name: 'Windows 93',
    url: 'https://www.windows93.net/',
  },
  {
    name: 'Eel Slap',
    url: 'https://eelslap.com/',
  },
  {
    name: 'Rotating Sandwiches',
    url: 'https://rotatingsandwiches.com/',
  },
  {
    name: 'Bluddit',
    url: '/?embed=1',
  },
]

function getNextAdIndex() {
  const saved = Number.parseInt(localStorage.getItem('lastAdIndex') ?? '-1', 10)
  const next = Number.isNaN(saved) ? 0 : (saved + 1) % ADS.length
  localStorage.setItem('lastAdIndex', String(next))
  return next
}

export default function MainFeed() {
  const isEmbedded = new URLSearchParams(window.location.search).get('embed') === '1'
  const [adIndex] = useState(() => isEmbedded ? 0 : getNextAdIndex())
  const currentAd = ADS[adIndex]

  const [posts, setPosts] = useState([])
  const [sortBy, setSortBy] = useState('New')
  const [limit, setLimit] = useState(25)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadPosts() {
      setLoading(true)
      setError('')

      const sort = {
        New: ['date', -1],
        Old: ['date', 1],
        Top: ['upvotes', -1],
        Bottom: ['upvotes', 1],
      }[sortBy]
      const data = await GetPosts(sort[0], sort[1], limit)

      if (ignore) return

      if (!data) {
        setError('Could not load posts from the server.')
      } else {
        // Handles either an array response or { result: [...] } / { posts: [...] }
        const list = Array.isArray(data) ? data : (data.result ?? data.posts ?? [])
        setPosts(Array.isArray(list) ? list.filter((post) => post?.id) : [])
      }

      setLoading(false)
    }

    loadPosts()

    return () => {
      ignore = true
    }
  }, [sortBy, limit])

  function handleSortChange(event) {
    setSortBy(event.target.value)
    setLimit(25)
  }

  // fixing eyaddev's mistake
  const getScore = (post) =>
    (post.upvotes ?? post.positiveVotes ?? 0) - (post.downvotes ?? post.negativeVotes ?? 0)
  const getDate = (post) => new Date(post.creationDate ?? post.createdAt ?? 0).getTime()
  const sortedPosts = [...posts].sort((a, b) => {
    if (sortBy === 'Top') return getScore(b) - getScore(a)
    if (sortBy === 'Bottom') return getScore(a) - getScore(b)
    if (sortBy === 'Old') return getDate(a) - getDate(b)
    return getDate(b) - getDate(a)
  })

  return (
    <div className="page-shell main-feed-shell">
      <div className="main-feed">
        {loading ? (
          <div className="main-feed__empty">
            <p>Loading posts...</p>
          </div>
        ) : error ? (
          <div className="main-feed__empty">
            <h2>{error}</h2>
            <Link to="/search" className="interactable button main-feed__empty-link">
              Explore Communities
            </Link>
          </div>
        ) : posts.length === 0 ? (
          <div className="main-feed__empty">
            <h2>No posts to show yet</h2>
            <p>---</p>
            <Link to="/search" className="interactable button main-feed__empty-link">
              Explore Communities
            </Link>
          </div>
        ) : (
          <>
            <div className="main-feed__controls">
              <span className="main-feed__label">Sort by:</span>
              <DropDown
                options={['New', 'Top', 'Bottom', 'Old']}
                value={sortBy}
                onChange={handleSortChange}
              />
            </div>
            {sortedPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onPostDeleted={(deletedId) =>
                  setPosts((currentPosts) =>
                    currentPosts.filter((currentPost) => String(currentPost.id) !== String(deletedId)),
                  )
                }
              />
            ))}
            {posts.length >= limit && (
              <button className="interactable button" type="button" onClick={() => setLimit((n) => n + 25)}>
                Load more
              </button>
            )}
          </>
        )}
      </div>

      {!isEmbedded && <aside className="main-feed-rail" aria-label="Sponsored">
        <section className="rail-card rail-ad">
          <header className="rail-card__header rail-ad__header">
            <h2>Promoted · {currentAd.name}</h2>
            <a
              href={currentAd.url === '/?embed=1' ? '/' : currentAd.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open ↗
            </a>
          </header>

          <iframe
            key={currentAd.url}
            src={currentAd.url}
            title={`${currentAd.name} Advertisement`}
            className="rail-ad__iframe"
            loading="lazy"
          />
        </section>
      </aside>}
    </div>
  )
}
