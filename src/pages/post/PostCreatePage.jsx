import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import PostForm from '../../components/PostForm'
import CommunityAvatar from '../../components/CommunityAvatar'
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
      if (!communityId) return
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

  useEffect(() => {
    let ignore = false
    GetCommunities().then((data) => {
      if (ignore) return
      const list = Array.isArray(data) ? data : data?.result ?? data?.communities
      setCommunities(Array.isArray(list) ? list.filter((item) => item?.id) : [])
    })
    return () => { ignore = true }
  }, [])

  return (
    <main className="page-shell">
      <div className="post-create-page">
        <h1 className="post-create-page__title">Create a post</h1>
        <CommunityPicker
          communities={communities}
          selectedId={communityId}
          selected={selected?.id === communityId ? selected.community : null}
          onSelect={(id) => setSearchParams({ communityId: id })}
        />
        {selectionError && <p role="alert">{selectionError}</p>}
        <PostForm
          communityId={communityId}
          community={selected?.id === communityId ? selected.community : null}
          owner={selected?.id === communityId ? selected.owner : null}
        />
      </div>
    </main>
  )
}

function CommunityPicker({ communities, selectedId, selected, onSelect }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const current = selected ?? communities?.find((item) => String(item.id) === String(selectedId))
  const matches = (communities ?? []).filter((item) => item.name?.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="post-community-picker" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }} onKeyDown={(event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        event.currentTarget.querySelector('button')?.focus()
      }
    }}>
      <button type="button" className="post-community-picker__trigger" aria-expanded={open}
        onClick={() => { setQuery(''); setOpen(!open) }}>
        {current && <CommunityAvatar src={current.profileImageUrl} />}
        <span>{current ? `b/${current.name}` : 'Choose a community'}</span>
        <span aria-hidden="true">▾</span>
      </button>
      {open && <div className="post-community-picker__menu">
        <input autoFocus aria-label="Search communities" placeholder="Search communities"
          value={query} onChange={(event) => setQuery(event.target.value)} />
        <div className="post-community-picker__options">
          {communities === null ? <p>Loading communities...</p> : matches.length === 0 ? <p>No communities found.</p> :
            matches.map((item) => <button type="button" key={item.id} onClick={() => {
              onSelect(item.id)
              setOpen(false)
            }}>
              <CommunityAvatar src={item.profileImageUrl} /> b/{item.name}
            </button>)}
        </div>
      </div>}
    </div>
  )
}
