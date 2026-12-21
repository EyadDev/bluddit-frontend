import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import CommunitySidebar from '../../components/CommunitySidebar'
import PostActions from '../../components/PostActions'
import CommentCard from '../../components/CommentCard'
import DropDown from '../../components/DropDown'
import TextField from '../../components/TextField'
import UserAvatar from '../../components/UserAvatar'
import { DeletePost, GetPostComments, GetPostData } from '../../api/PostAPI'
import { CreateComment } from '../../api/CommentAPI'
import { GetCommunityData } from '../../api/CommunityAPI'
import { GetUserData, GetUserVotes } from '../../api/UserAPI'
import { GetCurrentUserId } from '../../api/AuthAPI'
import useUserRecord from '../../hooks/useUserRecord'
import communityImage from '../../assets/Community.png'
import '../../styles/post.css'

function nestComments(comments) {
  const commentsById = new Map(
    comments.map((comment) => [comment.id, { ...comment, replies: [] }]),
  )
  const topLevelComments = []

  for (const comment of commentsById.values()) {
    const parent = commentsById.get(comment.parentId)
    if (parent) {
      parent.replies.push(comment)
    } else {
      topLevelComments.push(comment)
    }
  }

  return topLevelComments
}

function sortComments(comments, sort) {
  return [...comments].sort((commentA, commentB) => {
    if (sort === 'Top' || sort === 'Bottom') {
      const upvotesA = Number(commentA.upvotes ?? commentA.positiveVotes ?? 0) - Number(commentA.downvotes ?? commentA.negativeVotes ?? 0)
      const upvotesB = Number(commentB.upvotes ?? commentB.positiveVotes ?? 0) - Number(commentB.downvotes ?? commentB.negativeVotes ?? 0)
      return sort === 'Top' ? upvotesB - upvotesA : upvotesA - upvotesB
    }

    const dateA = new Date(commentA.creationDate ?? commentA.createdAt).getTime()
    const dateB = new Date(commentB.creationDate ?? commentB.createdAt).getTime()
    const timestampA = Number.isNaN(dateA) ? 0 : dateA
    const timestampB = Number.isNaN(dateB) ? 0 : dateB
    return sort === 'New' ? timestampB - timestampA : timestampA - timestampB
  })
}

function addUserVotesToComments(comments, userVotes) {
  if (!Array.isArray(comments)) return comments

  return comments.map((comment) => {
    const vote = userVotes.find(
      (userVote) => String(userVote.commentId) === String(comment.id),
    )
    return {
      ...comment,
      currentUserVote: vote?.value ?? 0,
      currentUserVoteId: vote?.id ?? null,
    }
  })
}

export default function PostPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [community, setCommunity] = useState(null)
  const [author, setAuthor] = useState(null)
  const [owner, setOwner] = useState(null)
  const [commentSort, setCommentSort] = useState('New')
  const [comments, setComments] = useState(null)
  const [commentsLoading, setCommentsLoading] = useState(true)
  const [commentDraft, setCommentDraft] = useState('')
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [commentError, setCommentError] = useState('')
  const [isDeletingPost, setIsDeletingPost] = useState(false)
  const [postDeleteError, setPostDeleteError] = useState('')
  const liveAuthor = useUserRecord(post?.authorId)
  const liveOwner = useUserRecord(community?.ownerId)
  const displayAuthor = liveAuthor ?? author
  const displayOwner = liveOwner ?? owner

  useEffect(() => {
    let ignore = false
    async function loadPost() {
      setCommentsLoading(true)
      const post = await GetPostData(id)
      if (ignore) return
      if (!post) {
        setPost(null)
        setComments(null)
        setCommentsLoading(false)
        return
      }
      const currentUserId = GetCurrentUserId()
      const [community, author, comments, votes] = await Promise.all([
        GetCommunityData(post.communityId),
        GetUserData(post.authorId),
        GetPostComments(id),
        currentUserId ? GetUserVotes(currentUserId) : [],
      ])
      const owner = community?.ownerId ? await GetUserData(community.ownerId) : null
      if (ignore) return
      const userVotes = Array.isArray(votes) ? votes : []
      const postVote = userVotes.find(
        (vote) => String(vote.postId) === String(post.id) && !vote.commentId,
      )

      setPost({
        ...post,
        currentUserVote: postVote?.value ?? 0,
        currentUserVoteId: postVote?.id ?? null,
      })
      setCommunity(community)
      setAuthor(author)
      setOwner(owner)
      setComments(addUserVotesToComments(comments, userVotes))
      setCommentsLoading(false)
    }

    loadPost()
    return () => { ignore = true }
  }, [id])

  async function handleCommentKeyDown(event) {
    if (event.key !== 'Enter') return

    event.preventDefault()
    if (isSubmittingComment) return

    const content = commentDraft.trim()
    if (!content) return

    const currentUserId = GetCurrentUserId()
    if (!currentUserId) {
      setCommentError('Log in to post a comment.')
      return
    }

    if (!post?.id) return

    setCommentError('')
    setIsSubmittingComment(true)

    try {
      const createdCommentId = await CreateComment(post.id, content)
      if (createdCommentId == null) {
        setCommentError('Could not post your comment. Please try again.')
        return
      }

      setCommentDraft('')
      const refreshedComments = await GetPostComments(id)
      if (!Array.isArray(refreshedComments)) {
        setCommentError('Your comment was posted, but comments could not be refreshed.')
        return
      }

      const votes = await GetUserVotes(currentUserId)
      const userVotes = Array.isArray(votes) ? votes : []
      setComments(addUserVotesToComments(refreshedComments, userVotes))
    } catch (error) {
      setCommentError(error instanceof Error ? error.message : 'Could not post your comment.')
    } finally {
      setIsSubmittingComment(false)
    }
  }

  async function handleReplyCreated() {
    const refreshedComments = await GetPostComments(id)
    if (!Array.isArray(refreshedComments)) {
      setCommentError('Your reply was posted, but comments could not be refreshed.')
      return
    }

    const currentUserId = GetCurrentUserId()
    const votes = currentUserId ? await GetUserVotes(currentUserId) : []
    setComments(addUserVotesToComments(refreshedComments, Array.isArray(votes) ? votes : []))
    setCommentError('')
  }

  async function handleDeletePost() {
    if (!post?.id || isDeletingPost) return

    setPostDeleteError('')
    setIsDeletingPost(true)
    try {
      const deletedPost = await DeletePost(post.id)
      if (!deletedPost) {
        setPostDeleteError('Could not delete this post. Please try again.')
        return
      }

      navigate(
        community?.id ? `/community/${encodeURIComponent(community.id)}` : '/',
        { replace: true },
      )
    } catch (error) {
      setPostDeleteError(error instanceof Error ? error.message : 'Could not delete this post.')
    } finally {
      setIsDeletingPost(false)
    }
  }

  function handleCommentDeleted(commentId) {
    setComments((currentComments) => {
      if (!Array.isArray(currentComments)) return currentComments

      const deletedIds = new Set([String(commentId)])
      let foundDescendant = true
      while (foundDescendant) {
        foundDescendant = false
        currentComments.forEach((comment) => {
          if (
            deletedIds.has(String(comment.parentId))
            && !deletedIds.has(String(comment.id))
          ) {
            deletedIds.add(String(comment.id))
            foundDescendant = true
          }
        })
      }

      return currentComments.filter((comment) => !deletedIds.has(String(comment.id)))
    })
  }

  const imageURL = post?.imageURL || post?.imageUrl
  const currentUserId = GetCurrentUserId()
  const isPostAuthor = Boolean(
    currentUserId && post?.authorId && currentUserId === String(post.authorId),
  )
  const isCommunityOwner = Boolean(
    currentUserId && community?.ownerId && currentUserId === String(community.ownerId),
  )

  if (!commentsLoading && !post) {
    return <p role="alert">Could not load this post.</p>
  }

  return (
    <main className="page-shell">
      <div className="post-page">
        <div className="post-page__layout">
          <article className="post-page__post">
            <header className="post-page__header">
              {community?.id ? (
                <Link
                  className="post-page__community-link"
                  to={`/community/${encodeURIComponent(community.id)}`}
                  aria-label={`View ${community.name}`}
                >
                  <img
                    className="avatar post-page__community-icon"
                    src={communityImage}
                    alt=""
                    aria-hidden="true"
                  />
                </Link>
              ) : (
                <img
                  className="avatar post-page__community-icon"
                  src={communityImage}
                  alt=""
                  aria-hidden="true"
                />
              )}
              <div className="post-page__community-details">
                <div className="post-page__community-line">
                  <h2>
                    {community?.id ? (
                      <Link
                        className="post-page__community-name"
                        to={`/community/${encodeURIComponent(community.id)}`}
                      >
                        {community.name}
                      </Link>
                    ) : community?.name ?? '---'}
                  </h2>
                  <time dateTime={post?.creationDate}>
                    {post?.timeSincePosted ?? (
                      post?.creationDate
                        ? new Date(post.creationDate).toLocaleDateString()
                        : '---'
                    )}
                  </time>
                </div>
                <div className="post-page__author">
                  <UserAvatar
                    alt={`${displayAuthor?.username ?? 'Unknown user'} profile`}
                    src={displayAuthor?.profileImage ?? displayAuthor?.profileImageUrl}
                    profileId={displayAuthor?.id ?? post?.authorId}
                  />
                  {displayAuthor?.id ? (
                    <Link
                      className="post-page__author-link"
                      to={`/profile/${encodeURIComponent(displayAuthor.id)}`}
                    >
                      {displayAuthor.username}
                    </Link>
                  ) : (
                    <span>{displayAuthor?.username ?? '---'}</span>
                  )}
                </div>
              </div>
            </header>

            <h1 className="post-page__title">{post?.title ?? '---'}</h1>

            {imageURL ? (
              <img
                className="post-page__image"
                src={imageURL}
                alt={post?.title ?? 'Post image'}
              />
            ) : (
              <div className="post-page__content">
                {post?.content ?? post?.body ?? '---'}
              </div>
            )}

            <PostActions
              positiveVotes={post?.upvotes ?? null}
              negativeVotes={post?.downvotes ?? null}
              replyCount={Array.isArray(comments) ? comments.length : null}
              itemType="post"
              entityId={post?.id}
              canEdit={isPostAuthor && !imageURL}
              canDelete={isPostAuthor || isCommunityOwner}
              onEdit={() => navigate(`/post/${encodeURIComponent(post.id)}/edit`)}
              onDelete={handleDeletePost}
              isDeleting={isDeletingPost}
              initialVote={post?.currentUserVote ?? 0}
              initialVoteId={post?.currentUserVoteId}
              isLoadingVote={!post}
              showClanker
            />
            {postDeleteError && <p role="alert">{postDeleteError}</p>}
            <div className="post-page__controls">
              <DropDown
                options={['Top', 'Bottom', 'New', 'Old']}
                value={commentSort}
                onChange={(event) => setCommentSort(event.target.value)}
                ariaLabel="Sort replies"
              />
              <TextField
                placeholder="Write your comment..."
                value={commentDraft}
                onChange={(event) => setCommentDraft(event.target.value)}
                onKeyDown={handleCommentKeyDown}
                disabled={!post || isSubmittingComment}
              />
            </div>
            {commentError && <p role="alert">{commentError}</p>}

            <section className="post-page__comments" aria-label="Comments">
              {commentsLoading ? (
                <p>Loading comments...</p>
              ) : Array.isArray(comments) ? (
                nestComments(sortComments(comments, commentSort)).map((comment) => (
                  <CommentCard
                    key={comment.id}
                    comment={comment}
                    communityOwnerId={community?.ownerId}
                    onCommentDeleted={handleCommentDeleted}
                    onReplyCreated={handleReplyCreated}
                    postId={post?.id}
                  />
                ))
              ) : (
                <p role="alert">Could not load comments.</p>
              )}
            </section>
          </article>

          <aside className="post-page__sidebar">
            <CommunitySidebar
              name={community?.name ?? '---'}
              description={community?.description ?? '---'}
              memberCount={community?.memberCount ?? '---'}
              rules={community?.rulesList}
              ownerName={displayOwner?.username ?? '---'}
              ownerId={displayOwner?.id ?? community?.ownerId}
              ownerImage={displayOwner?.profileImage ?? displayOwner?.profileImageUrl}
            />
          </aside>
        </div>
      </div>
    </main>
  )
}
