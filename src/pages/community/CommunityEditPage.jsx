import { useParams } from 'react-router'
import CommunityForm from '../../components/CommunityForm'

export default function CommunityEditPage() {
  const { id } = useParams()

  return (
    <CommunityForm
      mode="edit"
      cancelTo={`/community/${encodeURIComponent(id || 'default')}`}
      initialValues={{
        name: id || 'default',
        description: 'Default community description.',
        type: 'public',
        topic: 'Technology',
      }}
    />
  )
}