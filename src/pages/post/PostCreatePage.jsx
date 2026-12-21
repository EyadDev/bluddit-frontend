import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import PostForm from '../../components/PostForm'
import { GetCommunities, GetCommunityData } from '../../api/CommunityAPI'
import { GetUserData } from '../../api/UserAPI'
import '../../styles/community.css'
import '../../styles/post-create.css'

export default function PostCreatePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const communityId = searchParams.get('communityId')
  const [communities, setCommunities] = useState(null)
  const [selectionFailure, setSelectionFailure] = useState(null)
  const [selected, setSelected] = useState(null)
  const selectionError = selectionFailure?.id === (communityId ?? '') ? selectionFailure.message : ''

  useEffect(() => {
    let ignore = false
    async function load() {
      if (!communityId) {
        const data = await GetCommunities()
        if (ignore) return
        const list = Array.isArray(data) ? data : data?.result ?? data?.communities
        if (!Array.isArray(list)) setSelectionFailure({ id: '', message: 'Could not load communities.' })
        else {
          setSelectionFailure(null)
          setCommunities(list)
        }
        return
      }
      const community = await GetCommunityData(communityId)
      if (ignore) return
      if (!community) {
        setSelectionFailure({ id: communityId, message: 'Could not load this community.' })
        return
      }
      setSelectionFailure(null)
      setSelected({ id: communityId, community })
      const owner = community.ownerId ? await GetUserData(community.ownerId) : null
      if (!ignore) setSelected({ id: communityId, community, owner })
    }
    load()
    return () => { ignore = true }
  }, [communityId])

  if (!communityId) {
    return (
      <main className="page-shell">
        <div className="post-create-page">
          <h1>Create a post</h1>
          <p>Choose a community for your post.</p>
          {selectionError ? <p role="alert">{selectionError}</p> : communities === null ? (
            <p>Loading communities...</p>
          ) : communities.length === 0 ? (
            <p>No communities available.</p>
          ) : (
            <select
              className="textfield"
              aria-label="Choose a community"
              value=""
              onChange={(event) => setSearchParams({ communityId: event.target.value })}
            >
              <option value="" disabled>Select a community</option>
              {communities.filter((community) => community?.id).map((community) => (
                <option key={community.id} value={community.id}>{community.name}</option>
              ))}
            </select>
          )}
        </div>
      </main>
    )
  }

  if (selectionError) return <main className="page-shell"><p role="alert">{selectionError} <Link to="/post/create">Choose a community</Link></p></main>
  if (selected?.id !== communityId) return <main className="page-shell"><p>Loading community...</p></main>

  return (
    <PostForm
      key={communityId}
      communityId={communityId}
      community={selected.community}
      owner={selected.owner}
      ownerId={selected.owner?.id ?? selected.community.ownerId}
      ownerImage={selected.owner?.profileImage ?? selected.owner?.profileImageUrl}
    />
  )
}
