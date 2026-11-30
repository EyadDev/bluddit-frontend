import CommunityAvatar from '../../components/CommunityAvatar'
import CommunityBanner from '../../components/CommunityBanner'
import Button from '../../components/Button'

export default function CommunityPage() {
  return (
    <main className="page-shell">
      <div className="community-page">
        <CommunityBanner />
        <div className="community-layout">
          <div className="community-identity">
            <CommunityAvatar />
            <h1>r/default</h1>
          </div>
          <div className="community-right">
            <div className="community-actions">
              <Button text="Create Post"/>
              <Button text="Join"/>
            </div>
            <div className="community-sidebar">
              <h2> tagline </h2>
              <p> This is the Description of this community</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
