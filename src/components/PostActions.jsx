import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { GetCurrentUserId } from '../api/AuthAPI'
import likeUnclicked from '../assets/like_unclicked.png'
import likeClicked from '../assets/like_clicked.png'
import commentIcon from '../assets/comment.png'
import ContentActionButtons from './ContentActionButtons'
import { CreateVote, DeleteVote, UpdateVote } from '../api/VoteAPI'
import { GetPostSummary } from '../api/PostAPI'

export default function PostActions({
  positiveVotes,
  negativeVotes,
  replyCount,
  itemType,
  entityId,
  canEdit = false,
  canDelete = false,
  onEdit,
  onDelete,
  onReply,
  isDeleting = false,
  initialVote = 0,
  initialVoteId = null,
  isLoadingVote = false,
  showClanker = false,
}) {
  const [vote, setVote] = useState(initialVote)
  const [voteId, setVoteId] = useState(initialVoteId)
  const [isVoting, setIsVoting] = useState(false)
  const [voteError, setVoteError] = useState('')
  const votingRef = useRef(false)
  const [summary, setSummary] = useState('')
  const [summaryError, setSummaryError] = useState('')
  const [isSummarizing, setIsSummarizing] = useState(false)
  const totalVotes = positiveVotes - negativeVotes + vote - initialVote
  const votesAvailable = Number.isFinite(positiveVotes) && Number.isFinite(negativeVotes)
  const replyCountAvailable = Number.isFinite(replyCount)

  useEffect(() => {
    setVote(initialVote ?? 0)
    setVoteId(initialVoteId ?? null)
  }, [initialVote, initialVoteId])

  async function handleVote(nextVote) {
    if (votingRef.current || isLoadingVote) return

    const updatedVote = vote === nextVote ? 0 : nextVote
    setVoteError('')
    const previousVote = vote
    votingRef.current = true
    setVote(updatedVote)
    setIsVoting(true)

    try {
      if (voteId) {
        if (updatedVote === 0) {
          await DeleteVote(voteId)
          setVoteId(null)
        } else {
          await UpdateVote(voteId, updatedVote)
        }
      } else if (updatedVote !== 0) {
        const targetPostId = itemType === 'comment' ? null : entityId
        if (!entityId) throw new Error('Cannot vote on an item without an ID.')

        const createdVoteId = await CreateVote(
          targetPostId,
          updatedVote,
          itemType === 'comment' ? entityId : null,
        )
        if (!createdVoteId) throw new Error('The server did not return a vote ID.')
        setVoteId(createdVoteId)
      }

    } catch (error) {
      setVote(previousVote)
      setVoteError(error instanceof Error ? error.message : 'Could not save your vote.')
    } finally {
      votingRef.current = false
      setIsVoting(false)
    }
  }

  async function handleSummary() {
    if (!entityId || isSummarizing) return
    if (summary || summaryError) {
      setSummary('')
      setSummaryError('')
      return
    }
    setIsSummarizing(true)
    try {
      const result = await GetPostSummary(entityId)
      setSummary(result.source === 'local' ? `Local summary: ${result.text}` : result.text)
    } catch (error) {
      setSummaryError(error instanceof Error ? error.message : 'Could not summarize this post.')
    } finally {
      setIsSummarizing(false)
    }
  }

  return (
    <div className="post-actions">
      <div
        className={`post-actions__votes${vote === 1 ? ' is-liked' : ''}${vote === -1 ? ' is-disliked' : ''}`}
        role="group"
        aria-label={`${itemType === 'comment' ? 'Comment' : 'Post'} votes`}
      >
        <button
          className={`interactable post-actions__vote-button${vote === 1 ? ' is-active' : ''}`}
          type="button"
          disabled={isVoting || isLoadingVote}
          aria-label={`Like ${itemType === 'comment' ? 'comment' : 'post'}`}
          aria-pressed={vote === 1}
          onClick={(event) => {
            event.stopPropagation()
            handleVote(1)
          }}
        >
          <img className="post-actions__vote-icon--outline" src={likeUnclicked} alt="" />
          <img className="post-actions__vote-icon--filled" src={likeClicked} alt="" />
        </button>
        <span
          className="post-actions__vote-count"
          aria-label={votesAvailable ? `${totalVotes} total votes` : 'Vote total unavailable'}
        >
          {votesAvailable ? totalVotes : '---'}
        </span>
        <button
          className={`interactable post-actions__vote-button post-actions__vote-button--dislike${vote === -1 ? ' is-active' : ''}`}
          type="button"
          disabled={isVoting || isLoadingVote}
          aria-label={`Dislike ${itemType === 'comment' ? 'comment' : 'post'}`}
          aria-pressed={vote === -1}
          onClick={(event) => {
            event.stopPropagation()
            handleVote(-1)
          }}
        >
          <img className="post-actions__vote-icon--outline" src={likeUnclicked} alt="" />
          <img className="post-actions__vote-icon--filled" src={likeClicked} alt="" />
        </button>
      </div>
      <button
        className="interactable post-actions__replies"
        type="button"
        aria-label={
          onReply
            ? `Reply to comment${replyCountAvailable ? `, ${replyCount} replies` : ''}`
            : replyCountAvailable ? `${replyCount} replies` : 'Reply count unavailable'
        }
        onClick={(event) => {
          event.stopPropagation()
          onReply?.()
        }}
      >
        <img src={commentIcon} alt="" />
        <span>{replyCountAvailable ? replyCount : '---'}</span>
      </button>
      {itemType && (canEdit || canDelete || showClanker) && (
        <ContentActionButtons
          itemType={itemType}
          canEdit={canEdit}
          canDelete={canDelete}
          onEdit={onEdit}
          onDelete={onDelete}
          isDeleting={isDeleting}
          showClanker={showClanker}
          onSummary={handleSummary}
          isSummarizing={isSummarizing}
        />
      )}
      {voteError && (
        <span className="post-actions__error" role="alert">
          {voteError} {!GetCurrentUserId() && <Link to="/login">Log in</Link>}
        </span>
      )}
      {isSummarizing && <span role="status">Summarizing...</span>}
      {summary && <p role="status">{summary}</p>}
      {summaryError && <span role="alert">{summaryError}</span>}
    </div>
  )
}
