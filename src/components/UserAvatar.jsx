import userImage from '../assets/profile.png'

export default function UserAvatar() {
  return (
    <img className="avatar interactable user-avatar" src={userImage} alt="Profile" />
  )
}
