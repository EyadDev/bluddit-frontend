import { useState } from 'react'
import { Link } from 'react-router'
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
]

function getNextAdIndex() {
  const saved = Number.parseInt(localStorage.getItem('lastAdIndex') ?? '-1', 10)
  const next = Number.isNaN(saved) ? 0 : (saved + 1) % ADS.length
  localStorage.setItem('lastAdIndex', String(next))
  return next
}

export default function MainFeed() {
  const [adIndex] = useState(getNextAdIndex)
  const currentAd = ADS[adIndex]

  return (
    <div className="page-shell main-feed-shell">
      <div className="main-feed">
        <div className="main-feed__empty">
          <h2>No posts to show yet</h2>
          <p>---</p>
          <Link to="/search" className="interactable button main-feed__empty-link">
            Explore Communities
          </Link>
        </div>
      </div>

      <aside className="main-feed-rail" aria-label="Sponsored">
        <section className="rail-card rail-ad">
          <header className="rail-card__header rail-ad__header">
            <h2>Promoted · {currentAd.name}</h2>
            <a
              href={currentAd.url}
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
      </aside>
    </div>
  )
}