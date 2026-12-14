import CommunitySidebar from '../../components/CommunitySidebar'
import PostActions from '../../components/PostActions'
import DropDown from '../../components/DropDown'
import TextField from '../../components/TextField'
import communityImage from '../../assets/Community.png'

import { useNavigate } from 'react-router'

export default function PostPage(post) {
  const navigate = useNavigate()

  return (
    <main className="page-shell">
      <div className="post-page">
        <div className="post-page__layout">
          <article className="post-page__post">
            <header className="post-page__header">
              <img
                className="avatar interactable post-page__community-icon"
                src={communityImage}
                onClick={() => navigate(`/community/1`)}
                alt="r/default community"
              />
              <div className="post-page__community-details">
                <div className="post-page__community-line">
                  <h2>r/default</h2>
                  <time dateTime="2026-12-01T10:15:00+02:00">5 hours ago</time>
                </div>
                <span className="post-page__author">u/default-author</span>
              </div>
            </header>

            <h1 className="post-page__title">
              {post.Title}
            </h1>

            <div className="post-page__content">
              {post.Content}
            </div>

            <PostActions positiveVotes={post.Upvotes} negativeVotes={post.Downvotes} replyCount={0} />
            <div className="post-page__controls">
              <DropDown
                options={['Best', 'New', 'Old']}
                ariaLabel="Sort replies"
              />
              <TextField placeholder="Write your comment..." />
            </div>
          </article>

          <aside className="post-page__sidebar">
            <CommunitySidebar
              name="r/default"
              description="Default community description."
              memberCount="0"
              rules={[
                'Be respectful.',
                'Keep posts relevant.',
                'No spam',
              ]}
              ownerName="u/community-founder"
            />
          </aside>
        </div>
      </div>
    </main>
  )
}
