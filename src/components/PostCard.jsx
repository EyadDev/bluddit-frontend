import UserAvatar from './UserAvatar'
import PostActions from './PostActions'
import { useNavigate } from 'react-router'

export default function PostCard({ post }) {
  const navigate = useNavigate()

  return (
    <article
      className="interactable post-card"
      onClick={() => navigate(`/post/${post.id}`)}
    >
      <div className="post-card__thumbnail">
        {post.image ? (
          <img src={post.image} alt={post.imageAlt} />
        ) : (
          <svg
            className="post-card__text-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M6 3.75h8l4 4v12.5H6z" />
            <path d="M14 3.75v4h4M9 12h6M9 16h6" />
          </svg>
        )}
      </div>

      <div className="post-card__content">
        <div className="post-card__metadata">
          <div className="post-card__author">
            <UserAvatar alt={`${post.author} profile`} profileId={post.author} />
            <span>{post.author}</span>
          </div>
          <time dateTime={post.createdAt}>{post.timeSincePosted}</time>
        </div>

        <h2 className="post-card__title">{post.title}</h2>

        <div className="post-card__actions">
          <PostActions
            positiveVotes={post.positiveVotes}
            negativeVotes={post.negativeVotes}
            replyCount={post.replyCount}
            itemType="post"
            showClanker
          />
        </div>
      </div>
    </article>
  )
}
