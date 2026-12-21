import { useEffect, useState } from 'react'
import UserAvatar from './UserAvatar'
import PostActions from './PostActions'
import { Link, useNavigate } from 'react-router'
import { GetPostComments } from '../api/PostAPI'
import { GetUserData, GetUserVotes } from '../api/UserAPI'
import { GetCurrentUserId } from '../api/AuthAPI'
import { GetCommunityData } from '../api/CommunityAPI'
import { DeletePost } from '../api/PostAPI'
import useUserRecord from '../hooks/useUserRecord'

export default function PostCard({ post, onPostDeleted, showBody = false }) {
  const navigate = useNavigate()
  const [authorData, setAuthorData] = useState(null)
  const [commentCount, setCommentCount] = useState(post.replyCount ?? null)
  const [userVote, setUserVote] = useState(0)
  const [userVoteId, setUserVoteId] = useState(null)
  const [voteLoading, setVoteLoading] = useState(() => Boolean(GetCurrentUserId()))
  const [communityOwnerId, setCommunityOwnerId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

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

  useEffect(() => {
    let ignore = false

    async function loadCommunityOwner() {
      const community = post.communityId
        ? await GetCommunityData(post.communityId)
        : null
      if (!ignore) setCommunityOwnerId(community?.ownerId ?? null)
    }

    loadCommunityOwner()

    return () => {
      ignore = true
    }
  }, [post.communityId])

  useEffect(() => {
    let ignore = false

    async function loadUserVote() {
      const userId = GetCurrentUserId()
      if (!userId) {
        setUserVote(0)
        setUserVoteId(null)
        setVoteLoading(false)
        return
      }

      setVoteLoading(true)
      const votes = await GetUserVotes(userId)
      if (ignore) return

      const existingVote = Array.isArray(votes)
        ? votes.find((vote) => String(vote.postId) === String(post.id) && !vote.commentId)
        : null

      setUserVote(existingVote?.value ?? 0)
      setUserVoteId(existingVote?.id ?? null)
      setVoteLoading(false)
    }

    loadUserVote()

    return () => {
      ignore = true
    }
  }, [post.id])

  const liveAuthor = useUserRecord(post.authorId)
  const authorName = liveAuthor?.username ?? (typeof post.author === 'string'
      ? post.author
      : post.author?.username ?? authorData?.username ?? 'Unknown user')
    const authorId = post.authorId ?? post.author?.id ?? authorData?.id
    const currentUserId = GetCurrentUserId()
    const isPostAuthor = Boolean(
      currentUserId && post.authorId && String(currentUserId) === String(post.authorId),
    )
    const isCommunityOwner = Boolean(
      currentUserId && communityOwnerId && String(currentUserId) === String(communityOwnerId),
    )
    const image = post.imageUrl || post.image
    const canEditPost = isPostAuthor && !image
    const imageAlt = post.imageAlt ?? post.title ?? 'Post image'
    const createdAt = post.creationDate ?? post.createdAt
    const displayDate = post.timeSincePosted ?? (
      createdAt ? new Date(createdAt).toLocaleDateString() : ''
  )

    async function handleDeletePost() {
      if (isDeleting) return

      setDeleteError('')
      setIsDeleting(true)
      try {
        const deletedPost = await DeletePost(post.id)
        if (!deletedPost) {
          setDeleteError('Could not delete this post. Please try again.')
          return
        }

        onPostDeleted?.(post.id)
      } catch (error) {
        setDeleteError(error instanceof Error ? error.message : 'Could not delete this post.')
      } finally {
        setIsDeleting(false)
      }
    }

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
            <UserAvatar alt={`${authorName} profile`} src={authorData?.profileImage ?? authorData?.profileImageUrl ?? post.author?.profileImage} profileId={authorId} />
            {authorId ? (
              <Link
                to={`/profile/${encodeURIComponent(authorId)}`}
                onClick={(event) => event.stopPropagation()}
              >
                {authorName}
              </Link>
            ) : <span>{authorName}</span>}
          </div>
          <time dateTime={createdAt}>{displayDate}</time>
        </div>

        <h2 className="post-card__title">{post.title}</h2>
        {showBody && (post.content || post.body) && (
          <p className="post-card__body-preview">{post.content || post.body}</p>
        )}

        <div className="post-card__actions">
          <PostActions
            positiveVotes={post.positiveVotes ?? post.upvotes ?? 0}
            negativeVotes={post.negativeVotes ?? post.downvotes ?? 0}
            replyCount={commentCount}
            itemType="post"
            entityId={post.id}
            canEdit={canEditPost}
            canDelete={isPostAuthor || isCommunityOwner}
            onEdit={() => navigate(`/post/${encodeURIComponent(post.id)}/edit`)}
            onDelete={handleDeletePost}
            isDeleting={isDeleting}
            initialVote={userVote}
            initialVoteId={userVoteId}
            isLoadingVote={voteLoading}
            showClanker
          />
          {deleteError && <p role="alert">{deleteError}</p>}
        </div>
      </div>
    </article>
  )
}
