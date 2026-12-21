import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import CommunityBanner from '../../components/CommunityBanner'
import CommunityAvatar from '../../components/CommunityAvatar'
import CommunitySidebar from '../../components/CommunitySidebar'
import PostCard from '../../components/PostCard'
import DropDown from '../../components/DropDown'
import Button from '../../components/Button'
import { GetCommunityData, GetCommunityPosts } from '../../api/CommunityAPI';
import { GetUserData } from '../../api/UserAPI';
import '../../styles/community.css'
import '../../styles/post.css'

const POST_SORTS = {
  Top: { sortBy: 'upvotes', order: -1 },
  Bottom: { sortBy: 'upvotes', order: 1 },
  New: { sortBy: 'date', order: -1 },
  Old: { sortBy: 'date', order: 1 },
}

export default function CommunityPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [community, setCommunity] = useState(null);
  const [owner, setOwner] = useState(null);
  const [posts, setPosts] = useState(null);
  const [postSort, setPostSort] = useState('New');

  useEffect(() => {
    async function loadCommunity() {
      const community = await GetCommunityData(id);
      const owner = await GetUserData(community.ownerId);

      setCommunity(community);
      setOwner(owner);
    }

    loadCommunity();
  }, [id]);

  useEffect(() => {
    async function loadPosts() {
      const { sortBy, order } = POST_SORTS[postSort];
      const posts = await GetCommunityPosts(id, sortBy, order);
      setPosts(posts);
    }

    loadPosts();
  }, [id, postSort]);

  return (
    <main className="page-shell">
      <div className="community-page">
        <CommunityBanner bannerURI={community?.bannerImageUrl} />
        <div className="community-layout">
          <div className="community-main-content">
            <div className="community-identity">
              <div className="community-identity__heading">
                <CommunityAvatar src={community?.profileImageUrl} />
                <h1>{community?.name ?? '---'}</h1>
              </div>
            </div>
            <div className="community-actions">
              <Button text="Join" />
              <Button
                text="Create Post"
                type="button"
                onClick={() => navigate(`/post/create?communityId=${encodeURIComponent(id)}`)}
              />
              <DropDown
                options={['Top', 'Bottom', 'New', 'Old']}
                value={postSort}
                onChange={(event) => setPostSort(event.target.value)}
              />
              <DropDown options={['Last hour', 'Today', 'This Week', "This Month", "This Year", "All time"]} />
            </div>
            <section className="community-feed" aria-label="Community posts">
              {Array.isArray(posts) && posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </section>
          </div>
          <div className="community-right">
            <CommunitySidebar
              name={community?.name ?? '---'}
              description={community?.description ?? '---'}
              memberCount={community?.memberCount ?? '---'}
              rules={community?.rulesList}
              ownerName={owner?.username ?? '---'}
              ownerId={owner?.id ?? community?.ownerId}
              ownerImage={owner?.profileImage ?? owner?.profileImageUrl}
            />
          </div>
        </div>
      </div>
    </main>
  )
}
