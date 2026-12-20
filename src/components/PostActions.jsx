import { useState } from 'react'
import likeUnclicked from '../assets/like_unclicked.png'
import likeClicked from '../assets/like_clicked.png'
import commentIcon from '../assets/comment.png'
import ContentActionButtons from './ContentActionButtons'

export default function PostActions({
  positiveVotes,
  negativeVotes,
  replyCount,
  itemType,
  showClanker = false,
}) {
  const [vote, setVote] = useState(0)
  const totalVotes = positiveVotes + (vote === 1 ? 1 : 0)
    - negativeVotes - (vote === -1 ? 1 : 0)
  const votesAvailable = Number.isFinite(positiveVotes) && Number.isFinite(negativeVotes)
  const replyCountAvailable = Number.isFinite(replyCount)

  function handleVote(nextVote) {
    setVote((currentVote) => currentVote === nextVote ? 0 : nextVote)
  }

  return (
    <div className="post-actions">
      <div
        className={`post-actions__votes${vote === 1 ? ' is-liked' : ''}${vote === -1 ? ' is-disliked' : ''}`}
        role="group"
        aria-label="Post votes"
      >
        <button
          className={`interactable post-actions__vote-button${vote === 1 ? ' is-active' : ''}`}
          type="button"
          aria-label="Like post"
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
          aria-label="Dislike post"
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
        aria-label={replyCountAvailable ? `${replyCount} replies` : 'Reply count unavailable'}
      >
        <img src={commentIcon} alt="" />
        <span>{replyCountAvailable ? replyCount : '---'}</span>
      </button>
      {itemType && (
        <ContentActionButtons itemType={itemType} showClanker={showClanker} />
      )}
    </div>
  )
}
