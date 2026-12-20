import userImage from '../assets/profile.png'
import { Link } from 'react-router'

export default function UserAvatar({ alt = 'Profile', src, profileId }) {
  const image = <img className="avatar interactable user-avatar" src={src || userImage} alt={alt} />
  const normalizedProfileId = profileId?.replace(/^u\//, '').trim()

  if (!normalizedProfileId) {
    return image
  }

  return (
    <Link
      className="user-avatar-link"
      to={`/profile/${encodeURIComponent(normalizedProfileId)}`}
      aria-label={`View ${profileId} profile`}
      onClick={(event) => event.stopPropagation()}
    >
      {image}
    </Link>
  )
}