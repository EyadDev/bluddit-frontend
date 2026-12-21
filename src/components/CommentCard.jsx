import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import PostActions from './PostActions'
import ThreadLine from './ThreadLine'
import UserAvatar from './UserAvatar'
import { GetUserData } from '../api/UserAPI'
import { GetCurrentUserId } from '../api/AuthAPI'

export default function CommentCard({ comment, communityOwnerId, replyDepth = 0 }) {
  const [authorData, setAuthorData] = useState(null)
  const hasReplies = Boolean(comment.replies?.length)
  const showThreadLine = replyDepth > 0 || hasReplies
  const authorName = typeof comment.author === 'string'
    ? comment.author
    : comment.author?.username ?? authorData?.username ?? 'Unknown user'
  const authorId = authorData?.id ?? comment.authorId ?? comment.author?.id ?? comment.author
  const currentUserId = GetCurrentUserId()
  const isCommentAuthor = Boolean(
    currentUserId && comment.authorId && String(currentUserId) === String(comment.authorId),
  )
  const isCommunityOwner = Boolean(
    currentUserId && communityOwnerId && String(currentUserId) === String(communityOwnerId),
  )
  const createdAt = comment.creationDate ?? comment.createdAt
  const displayDate = comment.timeSincePosted ?? (
    createdAt ? new Date(createdAt).toLocaleDateString() : ''
  )

  useEffect(() => {
    let ignore = false

    async function loadAuthor() {
      const author = comment.authorId ? await GetUserData(comment.authorId) : null
      if (!ignore) setAuthorData(author)
    }

    loadAuthor()

    return () => {
      ignore = true
    }
  }, [comment.authorId])

  return (
    <article
      className={`comment-card${replyDepth > 0 ? ' comment-card--reply' : ''}`}
    >
      {showThreadLine && (
        <ThreadLine
          horizontal={replyDepth > 0}
          vertical={hasReplies}
        />
      )}

      <div className="comment-card__content">
        <div className="comment-card__metadata">
          <div className="comment-card__author">
          <UserAvatar alt={`${authorName} profile`} src={authorData?.profileImage ?? authorData?.profileImageUrl} profileId={authorId} />
            {authorId ? (
              <Link
                className="comment-card__author-link"
                to={`/profile/${encodeURIComponent(authorId)}`}
              >
                {authorName}
              </Link>
            ) : (
              <span>{authorName}</span>
            )}
          </div>
          <time dateTime={createdAt}>{displayDate}</time>
        </div>

        <p className="comment-card__body">{comment.content ?? comment.body}</p>

        <PostActions
          positiveVotes={comment.positiveVotes ?? comment.upvotes ?? 0}
          negativeVotes={comment.negativeVotes ?? comment.downvotes ?? 0}
          replyCount={comment.replyCount ?? comment.replies?.length ?? 0}
          itemType="comment"
          entityId={comment.id}
          canEdit={isCommentAuthor}
          canDelete={isCommentAuthor || isCommunityOwner}
          initialVote={comment.currentUserVote ?? 0}
          initialVoteId={comment.currentUserVoteId}
        />
      </div>

      {hasReplies && (
        <div className="comment-card__replies">
          {comment.replies.map((reply) => (
            <CommentCard
              key={reply.id}
              comment={reply}
              communityOwnerId={communityOwnerId}
              replyDepth={replyDepth + 1}
            />
          ))}
        </div>
      )}
    </article>
  )
}
