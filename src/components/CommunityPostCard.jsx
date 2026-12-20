import { useState } from 'react'
import UserAvatar from './UserAvatar'
import likeUnclicked from '../assets/like_unclicked.png'
import likeClicked from '../assets/like_clicked.png'

export default function CommunityPostCard({ post }) {
  const [vote, setVote] = useState(0)
  const positiveVotes = post.positiveVotes + (vote === 1 ? 1 : 0)
  const negativeVotes = post.negativeVotes + (vote === -1 ? 1 : 0)
  const totalVotes = positiveVotes - negativeVotes

  function handleVote(nextVote) {
    setVote((currentVote) => currentVote === nextVote ? 0 : nextVote)
  }

  return (
    <article className="community-post-card">
      <div className="community-post-card__thumbnail">
        {post.image ? (
          <img src={post.image} alt={post.imageAlt} />
        ) : (
          <svg
            className="community-post-card__text-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M6 3.75h8l4 4v12.5H6z" />
            <path d="M14 3.75v4h4M9 12h6M9 16h6" />
          </svg>
        )}
      </div>

      <div className="community-post-card__content">
        <div className="community-post-card__metadata">
          <div className="community-post-card__author">
            <UserAvatar alt={`${post.author} profile`} profileId={post.author} />
            <span>{post.author}</span>
          </div>
          <time dateTime={post.createdAt}>{post.timeSincePosted}</time>
        </div>

        <h2 className="community-post-card__title">{post.title}</h2>

        <div
          className={`community-post-card__votes${vote === 1 ? ' is-liked' : ''}${vote === -1 ? ' is-disliked' : ''}`}
          role="group"
          aria-label="Post votes"
        >
          <button
            className={`interactable community-post-card__vote-button${vote === 1 ? ' is-active' : ''}`}
            type="button"
            aria-label="Like post"
            aria-pressed={vote === 1}
            onClick={() => handleVote(1)}
          >
            <img className="community-post-card__vote-icon--outline" src={likeUnclicked} alt="" />
            <img className="community-post-card__vote-icon--filled" src={likeClicked} alt="" />
          </button>
          <span
            className="community-post-card__vote-count"
            aria-label={`${totalVotes} total votes`}
          >
            {totalVotes}
          </span>
          <button
            className={`community-post-card__vote-button community-post-card__vote-button--dislike${vote === -1 ? ' is-active' : ''}`}
            type="button"
            aria-label="Dislike post"
            aria-pressed={vote === -1}
            onClick={() => handleVote(-1)}
          >
            <img className="community-post-card__vote-icon--outline" src={likeUnclicked} alt="" />
            <img className="community-post-card__vote-icon--filled" src={likeClicked} alt="" />
          </button>
        </div>
      </div>
    </article>
  )
}
