import { Link } from 'react-router'
import '../styles/main-feed.css'

export default function MainFeed() {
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
    </div>
  )
}
