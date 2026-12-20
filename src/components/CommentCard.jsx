import PostActions from './PostActions'
import ThreadLine from './ThreadLine'
import UserAvatar from './UserAvatar'

export default function CommentCard({ comment, replyDepth = 0 }) {
  const hasReplies = Boolean(comment.replies?.length)
  const showThreadLine = replyDepth > 0 || hasReplies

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
            <UserAvatar alt={`${comment.author} profile`} profileId={comment.author} />
            <span>{comment.author}</span>
          </div>
          <time dateTime={comment.createdAt}>{comment.timeSincePosted}</time>
        </div>

        <p className="comment-card__body">{comment.body}</p>

        <PostActions
          positiveVotes={comment.positiveVotes}
          negativeVotes={comment.negativeVotes}
          replyCount={comment.replyCount}
          itemType="comment"
        />
      </div>

      {hasReplies && (
        <div className="comment-card__replies">
          {comment.replies.map((reply) => (
            <CommentCard
              key={reply.id}
              comment={reply}
              replyDepth={replyDepth + 1}
            />
          ))}
        </div>
      )}
    </article>
  )
}
