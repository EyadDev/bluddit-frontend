import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import CommunityAvatar from '../../components/CommunityAvatar'
import CommunitySidebar from '../../components/CommunitySidebar'
import DropDown from '../../components/DropDown'
import Button from '../../components/Button'
import { GetCommunityData } from '../../api/CommunityAPI';
import '../../styles/community.css'

export default function CommunityPage() {
  const { id } = useParams();
  const [community, setCommunity] = useState(null);

  useEffect(() => {
    async function loadCommunity() {
      const community = await GetCommunityData(id);
      setCommunity(community);
    }

    loadCommunity();
  }, [id]);

  return (
    <main className="page-shell">
      <div className="community-page">
        <div className="community-layout">
          <div className="community-main-content">
            <div className="community-identity">
              <div className="community-identity__heading">
                <CommunityAvatar />
                <h1>{community?.name ?? '---'}</h1>
              </div>
            </div>
            <div className="community-actions">
              <Button text="Join" />
              <Button text="Create Post" />
              <DropDown options={['Top', 'New', 'Bottom']} />
              <DropDown options={['Last hour', 'Today', 'This Week', "This Month", "This Year", "All time"]} />
            </div>
            <section className="community-feed" aria-label="Community posts">
            </section>
          </div>
          <div className="community-right">
            <CommunitySidebar
              name={community?.name ?? '---'}
              description={community?.description ?? '---'}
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
