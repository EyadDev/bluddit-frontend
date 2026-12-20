import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import PostCard from '../../components/PostCard'
import CommunityAvatar from '../../components/CommunityAvatar'
import DropDown from '../../components/DropDown'
import '../../styles/community.css'
import '../../styles/search.css'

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

  const matchingCommunities = []
  const matchingPosts = []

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