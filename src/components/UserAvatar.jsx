import userImage from '../assets/profile.png'

export default function UserAvatar({ alt = 'Profile' }) {
  return (
    <img className="avatar interactable user-avatar" src={userImage} alt={alt} />
  )
}
