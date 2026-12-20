import CommunityAvatar from '../../components/CommunityAvatar'
import CommunitySidebar from '../../components/CommunitySidebar'
import DropDown from '../../components/DropDown'
import Button from '../../components/Button'
import '../../styles/community.css'

export default function CommunityPage() {
  return (
    <main className="page-shell">
      <div className="community-page">
        <div className="community-layout">
          <div className="community-main-content">
            <div className="community-identity">
              <div className="community-identity__heading">
                <CommunityAvatar />
                <h1>---</h1>
              </div>
            </div>
            <div className="community-actions">
              <Button text="Join" />
              <Button text="Create Post" />
              <DropDown options={['Top', 'New', 'Bottom']} />
              <DropDown options={['Last hour', 'Today', 'This Week', "This Month", "This Year", "All time"]} />
            </div>
            <section className="community-feed" aria-label="Community posts">
              <p>---</p>
            </section>
          </div>
          <div className="community-right">
            <CommunitySidebar
              name="---"
              description="---"
              memberCount="---"
              rules={[]}
              ownerName="---"
            />
          </div>
        </div>
      </div>
    </main>
  )
}
