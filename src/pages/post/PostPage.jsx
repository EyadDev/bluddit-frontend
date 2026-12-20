import CommunitySidebar from '../../components/CommunitySidebar'
import CommentCard from '../../components/CommentCard'
import PostActions from '../../components/PostActions'
import DropDown from '../../components/DropDown'
import TextField from '../../components/TextField'
import communityImage from '../../assets/Community.png'
import '../../styles/post.css'

import { useNavigate } from 'react-router'

const POST_COMMENTS = [
  {
    id: 'comment-1',
    author: 'u/default-author',
    createdAt: '2026-12-01T10:15:00+02:00',
    timeSincePosted: '4 hours ago',
    body: 'This is a default comment for the post.',
    positiveVotes: 8,
    negativeVotes: 1,
    replyCount: 1,
    replies: [
      {
        id: 'reply-1',
        author: 'u/reply-author',
        createdAt: '2026-12-01T11:15:00+02:00',
        timeSincePosted: '3 hours ago',
        body: 'This is a reply to the comment.',
        positiveVotes: 3,
        negativeVotes: 0,
        replyCount: 1,
        replies: [
          {
            id: 'reply-2',
            author: 'u/reply-author',
            createdAt: '2026-12-01T11:15:00+02:00',
            timeSincePosted: '3 hours ago',
            body: 'This is a reply to the comment.',
            positiveVotes: 3,
            negativeVotes: 0,
            replyCount: 1,
            replies: [],
          },
        ],
      },
    ],
  },
  {
    id: 'comment-2',
    author: 'u/another-author',
    createdAt: '2026-12-01T12:15:00+02:00',
    timeSincePosted: '2 hours ago',
    body: 'This is another comment on the post.',
    positiveVotes: 5,
    negativeVotes: 0,
    replyCount: 0,
  },
]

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

            <PostActions
              positiveVotes={post.Upvotes}
              negativeVotes={post.Downvotes}
              replyCount={0}
              itemType="post"
              showClanker
            />
            <div className="post-page__controls">
              <DropDown
                options={['Best', 'New', 'Old']}
                ariaLabel="Sort replies"
              />
              <TextField placeholder="Write your comment..." />
            </div>

            <section className="post-page__comments" aria-label="Comments">
              {POST_COMMENTS.map((comment) => (
                <CommentCard key={comment.id} comment={comment} />
              ))}
            </section>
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
