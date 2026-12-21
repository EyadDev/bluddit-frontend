import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import PostActions from './PostActions'
import ThreadLine from './ThreadLine'
import UserAvatar from './UserAvatar'
import { GetUserData } from '../api/UserAPI'
import { GetCurrentUserId } from '../api/AuthAPI'
import { DeleteComment } from '../api/CommentAPI'

export default function CommentCard({
  comment,
  communityOwnerId,
  onCommentDeleted,
  replyDepth = 0,
}) {
  const [authorData, setAuthorData] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const hasReplies = Boolean(comment.replies?.length)
  const showThreadLine = replyDepth > 0 || hasReplies
  const authorName = typeof comment.author === 'string'
    ? comment.author
    : comment.author?.username ?? authorData?.username ?? 'Unknown user'
  const authorId = authorData?.id ?? comment.authorId ?? comment.author?.id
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

  async function handleDeleteComment() {
    if (isDeleting) return

    setDeleteError('')
    setIsDeleting(true)
    try {
      const deletedComment = await DeleteComment(comment.id)
      if (!deletedComment) {
        setDeleteError('Could not delete this comment. Please try again.')
        return
      }

      onCommentDeleted?.(comment.id)
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete this comment.')
    } finally {
      setIsDeleting(false)
    }
  }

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
          onDelete={handleDeleteComment}
          isDeleting={isDeleting}
          initialVote={comment.currentUserVote ?? 0}
          initialVoteId={comment.currentUserVoteId}
        />
        {deleteError && <p role="alert">{deleteError}</p>}
      </div>

      {hasReplies && (
        <div className="comment-card__replies">
          {comment.replies.map((reply) => (
            <CommentCard
              key={reply.id}
              comment={reply}
              communityOwnerId={communityOwnerId}
              onCommentDeleted={onCommentDeleted}
              replyDepth={replyDepth + 1}
            />
          ))}
        </div>
      )}
    </article>
  )
}
