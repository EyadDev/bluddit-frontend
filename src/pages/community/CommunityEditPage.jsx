import { useParams } from 'react-router'
import CommunityForm from '../../components/CommunityForm'

export default function CommunityEditPage() {
  const { id } = useParams()

  return (
    <CommunityForm
      mode="edit"
      cancelTo={id ? `/community/${encodeURIComponent(id)}` : '/'}
    />
  )
}