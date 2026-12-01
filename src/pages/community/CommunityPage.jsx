import CommunityAvatar from '../../components/CommunityAvatar'
import CommunityBanner from '../../components/CommunityBanner'
import CommunitySidebar from '../../components/CommunitySidebar'
import PostCard from '../../components/PostCard'
import DropDown from '../../components/DropDown'
import Button from '../../components/Button'
import postImage from '../../assets/no_thumbnail.png'

const communityPosts = [
  {
    id: 1,
    author: 'u/default-author',
    createdAt: '1970-01-01T00:00:00Z',
    timeSincePosted: '2 hours ago',
    title: 'Default post title',
    image: postImage,
    imageAlt: 'Unloaded Image',
    positiveVotes: 0,
    negativeVotes: 0,
    replyCount: 0,
  },{
    id: 1,
    author: 'u/default-author',
    createdAt: '1970-01-01T00:00:00Z',
    timeSincePosted: '2 hours ago',
    title: 'Default post title',
    image: postImage,
    imageAlt: 'Unloaded Image',
    positiveVotes: 0,
    negativeVotes: 0,
    replyCount: 0,
  },{
    id: 1,
    author: 'u/default-author',
    createdAt: '1970-01-01T00:00:00Z',
    timeSincePosted: '2 hours ago',
    title: 'Default post title',
    image: postImage,
    imageAlt: 'Unloaded Image',
    positiveVotes: 0,
    negativeVotes: 0,
    replyCount: 0,
  },{
    id: 1,
    author: 'u/default-author',
    createdAt: '1970-01-01T00:00:00Z',
    timeSincePosted: '2 hours ago',
    title: 'Default post title',
    image: postImage,
    imageAlt: 'Unloaded Image',
    positiveVotes: 0,
    negativeVotes: 0,
    replyCount: 0,
  },{
    id: 1,
    author: 'u/default-author',
    createdAt: '1970-01-01T00:00:00Z',
    timeSincePosted: '2 hours ago',
    title: 'Default post title',
    image: postImage,
    imageAlt: 'Unloaded Image',
    positiveVotes: 0,
    negativeVotes: 0,
    replyCount: 0,
  },{
    id: 1,
    author: 'u/default-author',
    createdAt: '1970-01-01T00:00:00Z',
    timeSincePosted: '2 hours ago',
    title: 'Default post title',
    image: postImage,
    imageAlt: 'Unloaded Image',
    positiveVotes: 0,
    negativeVotes: 0,
    replyCount: 0,
  },{
    id: 1,
    author: 'u/default-author',
    createdAt: '1970-01-01T00:00:00Z',
    timeSincePosted: '2 hours ago',
    title: 'Default post title',
    image: postImage,
    imageAlt: 'Unloaded Image',
    positiveVotes: 0,
    negativeVotes: 0,
    replyCount: 0,
  },
]

export default function CommunityPage() {
  return (
    <main className="page-shell">
      <div className="community-page">
        <CommunityBanner />
        <div className="community-layout">
          <div className="community-main-content">
            <div className="community-identity">
              <div className="community-identity__heading">
                <CommunityAvatar />
                <h1>b/default</h1>
              </div>
            </div>
            <div className="community-actions">
              <Button text="Join" />
              <Button text="Create Post" />
              <DropDown options={['Top', 'New', 'Bottom']} />
              <DropDown options={['Last hour', 'Today', 'This Week', "This Month", "This Year", "All time"]} />
            </div>
            <section className="community-feed" aria-label="Community posts">
              {communityPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </section>
          </div>
          <div className="community-right">
            <CommunitySidebar
              name="r/default"
              description="Default community description."
              memberCount="0"
              rules={[
                'Be respectful.',
                'Keep posts relevant.',
                'No spam.',
              ]}
              ownerName="u/community-founder"
            />
          </div>
        </div>
      </div>
    </main>
  )
}
