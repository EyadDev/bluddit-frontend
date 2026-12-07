import userImage from '../assets/profile.png'

export default function UserAvatar({ alt = 'Profile', src }) {
  return (
    <img className="avatar interactable user-avatar" src={src || userImage} alt={alt} />
  )
}