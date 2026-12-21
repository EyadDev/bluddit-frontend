import userImage from '../assets/profile.png'
import { useRef } from 'react'
import { createPortal } from 'react-dom'
import useUserRecord from '../hooks/useUserRecord'
import './UserAvatar.css'

export default function UserAvatar({ alt = 'Profile', src, profileId, preview = Boolean(profileId) }) {
  const dialogRef = useRef(null)
  const user = useUserRecord(profileId)
  const imageSrc = user ? (user.profileImage || user.profileImageUrl || userImage) : (src || userImage)
  const image = <img className="avatar interactable user-avatar" src={imageSrc} alt={alt} />

  if (!preview) return image

  return (
    <>
      <button
        type="button"
        className="user-avatar-link"
        aria-label={`Enlarge ${alt}`}
        onClick={(event) => {
          event.stopPropagation()
          dialogRef.current?.showModal()
        }}
      >
        {image}
      </button>
      {createPortal(
        <dialog
          ref={dialogRef}
          className="avatar-preview"
          aria-label={alt}
          onClick={(event) => {
            event.stopPropagation()
            if (event.target === event.currentTarget) event.currentTarget.close()
          }}
        >
          <img src={imageSrc} alt={alt} />
          <button
            type="button"
            className="avatar-preview__close"
            onClick={() => dialogRef.current?.close()}
          >
            Close
          </button>
        </dialog>,
        document.body,
      )}
    </>
  )
}
