// Community create page - renders the shared form in create mode
import CommunityForm from '../../components/CommunityForm'

export default function CommunityCreatePage() {
  // Create mode uses the shared community form
  return <CommunityForm mode="create" cancelTo="/" />
}
