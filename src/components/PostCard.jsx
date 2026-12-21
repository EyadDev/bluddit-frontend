import { useEffect, useState } from 'react'
import UserAvatar from './UserAvatar'
import PostActions from './PostActions'
import { useNavigate } from 'react-router'
import { GetPostComments } from '../api/PostAPI'
import { GetUserData } from '../api/UserAPI'

export default function PostCard({ post }) {
  const navigate = useNavigate()
  const [authorData, setAuthorData] = useState(null)
  const [commentCount, setCommentCount] = useState(post.replyCount ?? null)

  useEffect(() => {
    let ignore = false

    async function loadAuthor() {
      const author = post.authorId ? await GetUserData(post.authorId) : null
      if (!ignore) setAuthorData(author)
    }

    loadAuthor()

    return () => {
      ignore = true
    }
  }, [post.authorId])

  useEffect(() => {
    let ignore = false

    async function loadCommentCount() {
      const comments = await GetPostComments(post.id)
      if (!ignore) {
        setCommentCount(Array.isArray(comments) ? comments.length : null)
      }
    }

    loadCommentCount()

    return () => {
      ignore = true
    }
  }, [post.id])

  const authorName = typeof post.author === 'string'
      ? post.author
      : post.author?.username ?? authorData?.username ?? 'Unknown user'
    const authorId = authorData?.id ?? post.authorId ?? post.author?.id ?? post.author
    const image = post.imageUrl ?? post.image
    const imageAlt = post.imageAlt ?? post.title ?? 'Post image'
    const createdAt = post.creationDate ?? post.createdAt
    const displayDate = post.timeSincePosted ?? (
      createdAt ? new Date(createdAt).toLocaleDateString() : ''
  )

  return (
    <article
      className="interactable post-card"
      onClick={() => navigate(`/post/${post.id}`)}
    >
      <div className="post-card__thumbnail">
        {image ? (
          <img src={image} alt={imageAlt} />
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
            <UserAvatar alt={`${authorName} profile`} src={post.author?.profileImage} profileId={authorId} />
            <span>{authorName}</span>
          </div>
          <time dateTime={createdAt}>{displayDate}</time>
        </div>

        <h2 className="post-card__title">{post.title}</h2>

        <div className="post-card__actions">
          <PostActions
            positiveVotes={post.positiveVotes ?? post.upvotes ?? 0}
            negativeVotes={post.negativeVotes ?? post.downvotes ?? 0}
            replyCount={commentCount}
            itemType="post"
            showClanker
          />
        </div>
      </div>
    </article>
  )
}
