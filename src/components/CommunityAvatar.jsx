import communityImage from '../assets/Community.png'

export default function CommunityAvatar({ src, alt = 'Community' }) {
  return (
    <img
      className="avatar interactable community-avatar"
      src={src || communityImage}
      alt={alt}
    />
  )
}
