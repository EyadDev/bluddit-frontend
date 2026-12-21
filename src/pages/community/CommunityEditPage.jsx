// Community edit page - loads the community, then reuses the shared form
import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { GetCommunityData } from '../../api/CommunityAPI'
import CommunityForm from '../../components/CommunityForm'

export default function CommunityEditPage() {
  const { id } = useParams()
  const [community, setCommunity] = useState(null)

  // Load the existing community details for edit mode
  useEffect(() => {
    let ignore = false

    async function loadCommunity() {
      const data = await GetCommunityData(id)
      if (!ignore) setCommunity(data)
    }

    loadCommunity()

    return () => {
      ignore = true
    }
  }, [id])

  if (!community) {
    return (
      <main className="page-shell">
        <p>Loading community...</p>
      </main>
    )
  }

  return (
    <CommunityForm
      mode="edit"
      communityId={id}
      initialValues={{
        name: community.name || '',
        description: community.description || '',
        rules: community.rulesList || [],
        bannerImageUrl: community.bannerImageUrl || '',
        profileImageUrl: community.profileImageUrl || '',
      }}
      cancelTo={id ? `/community/${encodeURIComponent(id)}` : '/'}
    />
  )
}
