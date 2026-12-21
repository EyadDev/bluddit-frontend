import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import PostForm from '../../components/PostForm'
import { GetCommunityData } from '../../api/CommunityAPI'
import { GetUserData } from '../../api/UserAPI'
import '../../styles/community.css'
import '../../styles/post-create.css'

export default function PostCreatePage() {
  const [searchParams] = useSearchParams()
  const communityId = searchParams.get('communityId')
  const [availableCommunities, setAvailableCommunities] = useState([])
  const [community, setCommunity] = useState(null)
  const [owner, setOwner] = useState(null)

  useEffect(() => {
    let ignore = false

    async function loadCommunity() {
      if (!communityId) {
        setCommunity(null)
        setOwner(null)
        return
      }

      setCommunity(null)
      setOwner(null)
      const communityData = await GetCommunityData(communityId)
      if (ignore) return

      setCommunity(communityData)
      if (communityData?.ownerId) {
        const ownerData = await GetUserData(communityData.ownerId)
        if (!ignore) setOwner(ownerData)
      }
    }

    loadCommunity()

    return () => {
      ignore = true
    }
  }, [communityId])

  return (
    <PostForm
      communityId={communityId}
      community={community}
      owner={owner}
      ownerId={owner?.id ?? community?.ownerId}
      ownerImage={owner?.profileImage ?? owner?.profileImageUrl}
    />
  )
}
