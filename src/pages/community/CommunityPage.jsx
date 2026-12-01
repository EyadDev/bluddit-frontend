import CommunityAvatar from '../../components/CommunityAvatar'
import CommunityBanner from '../../components/CommunityBanner'
import Button from '../../components/Button'
import CommunitySidebar from '../../components/CommunitySidebar'
import PostCard from '../../components/PostCard'
import DropDown from '../../components/DropDown'
import postLandscape from '../../assets/post-landscape.svg'

const communityPosts = [
  {
    id: 'sunset',
    author: 'u/skywatcher',
    createdAt: '2026-12-01T13:15:00+02:00',
    timeSincePosted: '2 hours ago',
    title: 'The sunset over the valley was incredible tonight',
    image: postLandscape,
    imageAlt: 'Illustrated sunset over a mountain valley',
    positiveVotes: 124,
    negativeVotes: 3,
  },
  {
    id: 'small-joys',
    author: 'u/curious-crow',
    createdAt: '2026-12-01T10:15:00+02:00',
    timeSincePosted: '5 hours ago',
    title: 'What is one small thing that made your day better?',
    positiveVotes: 86,
    negativeVotes: 1,
  },
  {
    id: 'weekend-plans',
    author: 'u/weekdaywanderer',
    createdAt: '2026-11-30T14:15:00+02:00',
    timeSincePosted: 'Yesterday',
    title: 'Share your plans for the weekend',
    positiveVotes: 42,
    negativeVotes: 2,
  },
  {
    id: 'reading-list',
    author: 'u/page_turner',
    createdAt: '2026-11-30T09:30:00+02:00',
    timeSincePosted: 'Yesterday',
    title: 'What has everyone been reading lately?',
    positiveVotes: 31,
    negativeVotes: 0,
  },
  {
    id: 'desk-setup',
    author: 'u/pixel-perfect',
    createdAt: '2026-11-29T15:40:00+02:00',
    timeSincePosted: '2 days ago',
    title: 'Finally finished setting up my little corner of the house',
    image: postLandscape,
    imageAlt: 'Illustrated sunset over a mountain valley',
    positiveVotes: 73,
    negativeVotes: 4,
  },
  {
    id: 'favorite-recipes',
    author: 'u/simmering',
    createdAt: '2026-11-29T11:10:00+02:00',
    timeSincePosted: '2 days ago',
    title: 'What is your go-to comfort meal?',
    positiveVotes: 58,
    negativeVotes: 1,
  },
  {
    id: 'music-discovery',
    author: 'u/tunefinder',
    createdAt: '2026-11-28T17:25:00+02:00',
    timeSincePosted: '3 days ago',
    title: 'Share a song you think more people should hear',
    positiveVotes: 104,
    negativeVotes: 3,
  },
  {
    id: 'weekend-walk',
    author: 'u/slow-traveler',
    createdAt: '2026-11-28T10:05:00+02:00',
    timeSincePosted: '3 days ago',
    title: 'Found a quiet trail just outside the city',
    image: postLandscape,
    imageAlt: 'Illustrated sunset over a mountain valley',
    positiveVotes: 91,
    negativeVotes: 2,
  },
  {
    id: 'learning-project',
    author: 'u/making-progress',
    createdAt: '2026-11-27T16:45:00+02:00',
    timeSincePosted: '4 days ago',
    title: 'I started learning something new this month. What are you learning?',
    positiveVotes: 47,
    negativeVotes: 0,
  },
  {
    id: 'morning-routine',
    author: 'u/early-bird',
    createdAt: '2026-11-27T08:20:00+02:00',
    timeSincePosted: '4 days ago',
    title: 'What does your ideal slow morning look like?',
    positiveVotes: 65,
    negativeVotes: 2,
  },
  {
    id: 'small-victory',
    author: 'u/one-step-at-a-time',
    createdAt: '2026-11-26T14:00:00+02:00',
    timeSincePosted: '5 days ago',
    title: 'A reminder to celebrate the small wins too',
    positiveVotes: 137,
    negativeVotes: 1,
  },
  {
    id: 'local-discovery',
    author: 'u/neighborhood-notes',
    createdAt: '2026-11-25T12:15:00+02:00',
    timeSincePosted: '6 days ago',
    title: 'Discovered a lovely little cafe while exploring my neighborhood',
    positiveVotes: 52,
    negativeVotes: 1,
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
              description="A place for everyone to share, discuss, and discover something new."
              memberCount="128,450"
              rules={[
                'Be respectful to one another.',
                'Keep posts relevant to the community.',
                'No spam or misleading content.',
              ]}
              ownerName="u/community-founder"
            />
          </div>
        </div>
      </div>
    </main>
  )
}
