import communityImage from '../assets/Community.png'
import { useNavigate } from 'react-router'

export default function CommunityAvatar() {
  const navigate = useNavigate()

  return (
    <img
      className="avatar interactable community-avatar"
      onClick={() => navigate(`/community/1`)}
      src={communityImage}
      alt="Community"
    />
  )
}
