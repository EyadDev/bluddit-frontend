import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import PostCard from '../../components/PostCard'
import CommunityAvatar from '../../components/CommunityAvatar'
import DropDown from '../../components/DropDown'
import banner from '../../assets/banner.png'
import '../../styles/community.css'
import '../../styles/search.css'
const MOCK_COMMUNITIES = [
  {
    id: '1',
    name: 'default',
    description: 'General discussions, announcements, and everyday posts across Bluddit.',
    members: 1420,
  },
  {
    id: '2',
    name: 'computerscience',
    description: 'Algorithms, systems, AI, and software engineering.',
    members: 980,
  },
  {
    id: '3',
    name: 'cybersecurity',
    description: 'Network defense, CTFs, packet analysis, and security engineering.',
    members: 640,
  },
  {
    id: '4',
    name: 'egypttech',
    description: 'Developers, students, and startups across Egypt.',
    members: 510,
  },
]

const MOCK_POSTS = [
  {
    id: 'algo-notes',
    communityId: '2',
    communityName: 'computerscience',
    author: 'u/graph_explorer',
    createdAt: '2026-11-30T14:15:00+02:00',
    timeSincePosted: '2 days ago',
    title: 'Visualizing Dijkstra vs A* on weighted grids',
    positiveVotes: 210,
    negativeVotes: 4,
  },
  {
    id: 'sunset',
    communityId: '1',
    communityName: 'default',
    author: 'u/skywatcher',
    createdAt: '2026-12-01T16:15:00+02:00',
    timeSincePosted: '1 day ago',
    title: 'The sunset over the valley was incredible tonight',
    image: banner,
    imageAlt: 'Community banner landscape',
    positiveVotes: 124,
    negativeVotes: 3,
  },
  {
    id: 'wireshark-tips',
    communityId: '3',
    communityName: 'cybersecurity',
    author: 'u/packet_hound',
    createdAt: '2026-12-02T09:00:00+02:00',
    timeSincePosted: '3 hours ago',
    title: 'Essential Wireshark display filters for spotting ARP spoofing fast',
    positiveVotes: 95,
    negativeVotes: 2,
  },
  {
    id: 'small-joys',
    communityId: '1',
    communityName: 'default',
    author: 'u/curious-crow',
    createdAt: '2026-12-01T13:15:00+02:00',
    timeSincePosted: '1 day ago',
    title: 'What is one small thing that made your day better?',
    positiveVotes: 86,
    negativeVotes: 1,
  },
]

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const activeTab = searchParams.get('tab') || 'all'
  const [sortBy, setSortBy] = useState('Top')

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

  const matchingCommunities = MOCK_COMMUNITIES.filter(
    (c) =>
      !normalized ||
      c.name.toLowerCase().includes(normalized) ||
      c.description.toLowerCase().includes(normalized),
  )

  const matchingPosts = MOCK_POSTS.filter(
    (p) =>
      !normalized ||
      p.title.toLowerCase().includes(normalized) ||
      p.author.toLowerCase().includes(normalized) ||
      p.communityName.toLowerCase().includes(normalized),
  ).sort((a, b) => {
    if (sortBy === 'New') {
      return new Date(b.createdAt) - new Date(a.createdAt)
    }
    return b.positiveVotes - b.negativeVotes - (a.positiveVotes - a.negativeVotes)
  })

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
              className={`interactable button${activeTab === 'popular' ? ' is-selected' : ''}`}
              onClick={() => handleTabChange('popular')}
            >
              Popular Posts
            </button>
            <button
              type="button"
              className={`interactable button${activeTab === 'communities' ? ' is-selected' : ''}`}
              onClick={() => handleTabChange('communities')}
            >
              Communities ({matchingCommunities.length})
            </button>
          </div>
        </div>

        {(activeTab === 'all' || activeTab === 'communities') && (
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
                    <CommunityAvatar />
                    <div className="search-community-card__info">
                      <h3>b/{community.name}</h3>
                      <p>{community.description}</p>
                      <span>{community.members} members</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {(activeTab === 'all' || activeTab === 'popular') && (
          <section className="search-page__section" aria-label="Posts">
            <div className="search-page__posts-header">
              <h2 className="search-page__section-title">
                {normalized ? `Posts matching "${query}"` : 'Popular Posts'}
              </h2>
              <DropDown
                options={['Top', 'New']}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              />
            </div>

            {matchingPosts.length === 0 ? (
              <p className="search-page__empty">No matching posts found.</p>
            ) : (
              <div className="community-feed">
                {matchingPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}