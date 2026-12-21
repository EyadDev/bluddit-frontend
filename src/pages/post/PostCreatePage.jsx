import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import Button from '../../components/Button'
import CommunityAvatar from '../../components/CommunityAvatar'
import CommunitySidebar from '../../components/CommunitySidebar'
import ImageView from '../../components/ImageView'
import MultiRowTextField from '../../components/MultiRowTextField'
import TextField from '../../components/TextField'
import { GetCommunityData } from '../../api/CommunityAPI'
import { GetUserData } from '../../api/UserAPI'
import '../../styles/community.css'
import '../../styles/post-create.css'

export default function PostCreatePage() {
  const [postType, setPostType] = useState('text')
  const [searchParams] = useSearchParams()
  const communityId = searchParams.get('communityId')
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
      } else {
        setOwner(null)
      }
    }

    loadCommunity()

    return () => {
      ignore = true
    }
  }, [communityId])

  return (
    <main className="page-shell">
      <div className="post-create-page">
        <div className="post-create-page__layout">
          <section className="post-create-page__form" aria-label="Create post">
            <div className="post-create-page__community">
              <CommunityAvatar src={community?.profileImageUrl} />
              <h1>{community?.name ?? '---'}</h1>
            </div>

            <div className="post-create-page__fields">
              <TextField placeholder="Post title" />
              {postType === 'text' ? (
                <MultiRowTextField placeholder="Write your post..." />
              ) : (
                <ImageView />
              )}
            </div>

            <div className="post-create-page__actions">
              <div className="post-create-page__type-controls" role="group" aria-label="Post type">
                <button
                  className={`interactable button post-create-page__type-button${postType === 'text' ? ' is-active' : ''}`}
                  type="button"
                  aria-pressed={postType === 'text'}
                  onClick={() => setPostType('text')}
                >
                  Text
                </button>
                <button
                  className={`interactable button post-create-page__type-button${postType === 'image' ? ' is-active' : ''}`}
                  type="button"
                  aria-pressed={postType === 'image'}
                  onClick={() => setPostType('image')}
                >
                  Image
                </button>
              </div>
              <Button text="Add Post" type="button" />
            </div>
          </section>

          <aside className="post-create-page__sidebar">
            <CommunitySidebar
              name={community?.name ?? '---'}
              description={community?.description ?? '---'}
              memberCount={community?.memberCount ?? '---'}
              rules={community?.rulesList}
              ownerName={owner?.username ?? '---'}
              ownerId={owner?.id ?? community?.ownerId}
              ownerImage={owner?.profileImage ?? owner?.profileImageUrl}
            />
          </aside>
        </div>
      </div>
    </main>
  )
}
