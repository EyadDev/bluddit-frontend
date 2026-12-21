import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import PostActions from './PostActions'
import ThreadLine from './ThreadLine'
import UserAvatar from './UserAvatar'
import { GetUserData } from '../api/UserAPI'
import { GetCurrentUserId } from '../api/AuthAPI'
import { CreateComment, DeleteComment, UpdateComment } from '../api/CommentAPI'
import TextField from './TextField'
import Button from './Button'
import useUserRecord from '../hooks/useUserRecord'

export default function CommentCard({
  comment,
  communityOwnerId,
  onCommentDeleted,
  onReplyCreated,
  postId: parentPostId,
  replyDepth = 0,
}) {
  const [authorData, setAuthorData] = useState(null)
  const liveAuthor = useUserRecord(comment.authorId)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [commentContent, setCommentContent] = useState(comment.content ?? comment.body ?? '')
  const [editContent, setEditContent] = useState(comment.content ?? comment.body ?? '')
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [editError, setEditError] = useState('')
  const [replyDraft, setReplyDraft] = useState('')
  const [isReplying, setIsReplying] = useState(false)
  const [isSubmittingReply, setIsSubmittingReply] = useState(false)
  const [replyError, setReplyError] = useState('')
  const postId = comment.postId ?? parentPostId
  const hasReplies = Boolean(comment.replies?.length)
  const showThreadLine = replyDepth > 0 || hasReplies
  const authorName = liveAuthor?.username ?? (typeof comment.author === 'string'
    ? comment.author
    : comment.author?.username ?? authorData?.username ?? 'Unknown user')
  const authorId = comment.authorId ?? comment.author?.id ?? authorData?.id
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

  function startEditing() {
    setIsReplying(false)
    setReplyError('')
    setEditContent(commentContent)
    setEditError('')
    setIsEditing(true)
  }

  function cancelEditing() {
    setEditContent(commentContent)
    setEditError('')
    setIsEditing(false)
  }

  function startReplying() {
    setIsEditing(false)
    setEditError('')
    setReplyDraft('')
    setReplyError('')
    setIsReplying(true)
  }

  function cancelReplying() {
    setReplyDraft('')
    setReplyError('')
    setIsReplying(false)
  }

  async function handleReplyKeyDown(event) {
    if (event.key !== 'Enter') return

    event.preventDefault()
    if (isSubmittingReply) return

    const content = replyDraft.trim()
    if (!content) return

    if (!GetCurrentUserId()) {
      setReplyError('Log in to reply.')
      return
    }
    if (!postId) {
      setReplyError('Could not determine which post this reply belongs to.')
      return
    }

    setReplyError('')
    setIsSubmittingReply(true)
    try {
      const createdCommentId = await CreateComment(postId, content, comment.id)
      if (createdCommentId == null) {
        setReplyError('Could not post your reply. Please try again.')
        return
      }

      setReplyDraft('')
      setIsReplying(false)
      await onReplyCreated?.()
    } catch (error) {
      setReplyError(error instanceof Error ? error.message : 'Could not post your reply.')
    } finally {
      setIsSubmittingReply(false)
    }
  }

  async function handleEditKeyDown(event) {
    if (event.key !== 'Enter') return

    event.preventDefault()
    if (isSaving) return

    const content = editContent.trim()
    if (!content) {
      setEditError('Comment cannot be empty.')
      return
    }

    setIsSaving(true)
    setEditError('')
    const updated = await UpdateComment(comment.id, postId, content)
    if (updated) {
      setCommentContent(content)
      setIsEditing(false)
    } else {
      setEditError('Could not save your comment. Please try again.')
    }
    setIsSaving(false)
  }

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
            <UserAvatar
              alt={`${authorName} profile`}
              src={authorData?.profileImage ?? authorData?.profileImageUrl}
              profileId={authorId}
            />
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

        {isEditing ? (
          <>
            <TextField
              className="comment-card__edit-input"
              placeholder="Edit comment"
              value={editContent}
              onChange={(event) => {
                setEditContent(event.target.value)
                setEditError('')
              }}
              onKeyDown={handleEditKeyDown}
              disabled={isSaving}
              autoFocus
            />
            <div className="comment-card__edit-actions">
              <Button
                text="Cancel"
                type="button"
                onClick={cancelEditing}
                disabled={isSaving}
              />
            </div>
            {editError && <p role="alert">{editError}</p>}
          </>
        ) : (
          <>
            <p className="comment-card__body">{commentContent}</p>
            <PostActions
              positiveVotes={comment.positiveVotes ?? comment.upvotes ?? 0}
              negativeVotes={comment.negativeVotes ?? comment.downvotes ?? 0}
              replyCount={comment.replyCount ?? comment.replies?.length ?? 0}
              itemType="comment"
              entityId={comment.id}
              canEdit={isCommentAuthor}
              canDelete={isCommentAuthor || isCommunityOwner}
              onEdit={startEditing}
              onReply={startReplying}
              onDelete={handleDeleteComment}
              isDeleting={isDeleting}
              initialVote={comment.currentUserVote ?? 0}
              initialVoteId={comment.currentUserVoteId}
            />
            {deleteError && <p role="alert">{deleteError}</p>}
            {isReplying && (
              <>
                <TextField
                  className="comment-card__edit-input"
                  placeholder="Write a reply..."
                  value={replyDraft}
                  onChange={(event) => {
                    setReplyDraft(event.target.value)
                    setReplyError('')
                  }}
                  onKeyDown={handleReplyKeyDown}
                  disabled={isSubmittingReply}
                  autoFocus
                />
                <div className="comment-card__edit-actions">
                  <Button
                    text="Cancel"
                    type="button"
                    onClick={cancelReplying}
                    disabled={isSubmittingReply}
                  />
                </div>
                {replyError && <p role="alert">{replyError}</p>}
              </>
            )}
          </>
        )}
      </div>

      {hasReplies && (
        <div className="comment-card__replies">
          {comment.replies.map((reply) => (
            <CommentCard
              key={reply.id}
              comment={reply}
              communityOwnerId={communityOwnerId}
              onCommentDeleted={onCommentDeleted}
              onReplyCreated={onReplyCreated}
              postId={postId}
              replyDepth={replyDepth + 1}
            />
          ))}
        </div>
      )}
    </article>
  )
}
