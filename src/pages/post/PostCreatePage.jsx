import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import Button from '../../components/Button'
import CommunityAvatar from '../../components/CommunityAvatar'
import CommunitySidebar from '../../components/CommunitySidebar'
import ImageView from '../../components/ImageView'
import MultiRowTextField from '../../components/MultiRowTextField'
import TextField from '../../components/TextField'
import { GetCommunities, GetCommunityData } from '../../api/CommunityAPI'
import { GetUserData } from '../../api/UserAPI'
import { GetCurrentUserId } from '../../api/AuthAPI'
import { CreatePost } from '../../api/PostAPI'
import '../../styles/community.css'
import '../../styles/post-create.css'

export default function PostCreatePage() {
  const [postType, setPostType] = useState('text')
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const communityId = searchParams.get('communityId')
  const [availableCommunities, setAvailableCommunities] = useState([])
  const [community, setCommunity] = useState(null)
  const [owner, setOwner] = useState(null)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [image, setImage] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    let ignore = false
    async function loadChoices() {
      const userId = GetCurrentUserId()
      if (communityId || !userId) return
      const [user, communities] = await Promise.all([GetUserData(userId), GetCommunities()])
      if (ignore) return
      const memberships = new Set((user?.communityMemberships ?? []).map((m) => String(m.communityId)))
      setAvailableCommunities(Array.isArray(communities)
        ? communities.filter((c) => c?.id && memberships.has(String(c.id)))
        : [])
    }
    loadChoices()
    return () => { ignore = true }
  }, [communityId])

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

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError('')

    if (!communityId || !community) {
      setSubmitError('Choose a community before creating a post.')
      return
    }
    if (!title.trim()) {
      setSubmitError('A post title is required.')
      return
    }
    if (postType === 'text' && !body.trim()) {
      setSubmitError('A post body is required.')
      return
    }
    if (postType === 'image' && !image) {
      setSubmitError('Choose an image to upload.')
      return
    }

    setIsSubmitting(true)
    try {
      const post = await CreatePost(
        communityId,
        title.trim(),
        body.trim() || title.trim(),
        postType === 'image' ? image : undefined,
      )

      if (!post?.id) {
        setSubmitError('The server did not return the created post.')
        return
      }

      navigate(`/post/${encodeURIComponent(post.id)}`)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Could not create the post.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-shell">
      <div className="post-create-page">
        <div className="post-create-page__layout">
          <form className="post-create-page__form" aria-label="Create post" onSubmit={handleSubmit}>
            <div className="post-create-page__community">
              {communityId ? (
                <>
                  <CommunityAvatar src={community?.profileImageUrl} />
                  <h1>{community?.name ?? 'Loading community...'}</h1>
                </>
              ) : GetCurrentUserId() ? (
                <label>
                  Community
                  <select value="" onChange={(event) => setSearchParams({ communityId: event.target.value })}>
                    <option value="" disabled>Choose a community</option>
                    {availableCommunities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>
              ) : <Link to="/login">Log in to create a post</Link>}
            </div>

            <div className="post-create-page__fields">
              <TextField
                placeholder="Post title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={300}
                required
              />
              {postType === 'image' ? (
                <ImageView onFileChange={setImage} />
              ) : (
                <MultiRowTextField
                  placeholder="Write your post..."
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  maxLength={40000}
                  required
                />
              )}
              {submitError && <p role="alert">{submitError}</p>}
            </div>

            <div className="post-create-page__actions">
              <div className="post-create-page__type-controls" role="group" aria-label="Post type">
                <button
                  className={`interactable button post-create-page__type-button${postType === 'text' ? ' is-active' : ''}`}
                  type="button"
                  aria-pressed={postType === 'text'}
                  onClick={() => {
                    setPostType('text')
                    setImage(null)
                  }}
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
              <Button
                text={isSubmitting ? 'Adding...' : 'Add Post'}
                type="submit"
                disabled={isSubmitting || !community}
              />
            </div>
          </form>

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
