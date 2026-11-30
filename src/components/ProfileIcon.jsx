import profileImage from '../assets/profile.png'

export default function ProfileIcon() {
  return (
    <div className="ProfileIcon">
        <img className="ProfileImg Interactable" src={profileImage} alt="Profile" />
    </div>
  )
}