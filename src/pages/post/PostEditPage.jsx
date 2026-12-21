import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import PostForm from '../../components/PostForm'
import { GetCommunityData } from '../../api/CommunityAPI'
import { GetPostData } from '../../api/PostAPI'
import { GetUserData } from '../../api/UserAPI'
import '../../styles/community.css'
import '../../styles/post-create.css'

export default function PostEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [community, setCommunity] = useState(null)
  const [owner, setOwner] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadPost() {
      const postData = await GetPostData(id)
      if (ignore) return

      if (!postData) {
        setError('Could not load this post.')
        return
      }

      if (postData.imageUrl || postData.imageURL) {
        navigate(`/post/${encodeURIComponent(id)}`, { replace: true })
        return
      }

      const communityData = await GetCommunityData(postData.communityId)
      if (ignore) return

      if (!communityData) {
        setError("Could not load this post's community.")
        return
      }

      const ownerData = communityData.ownerId
        ? await GetUserData(communityData.ownerId)
        : null
      if (ignore) return

      setPost(postData)
      setCommunity(communityData)
      setOwner(ownerData)
    }

    loadPost()

    return () => {
      ignore = true
    }
  }, [id, navigate])

  if (error) {
    return (
      <main className="page-shell">
        <p role="alert">{error}</p>
      </main>
    )
  }

  if (!post || !community) {
    return (
      <main className="page-shell">
        <p>Loading post...</p>
      </main>
    )
  }

  return (
    <PostForm
      mode="edit"
      communityId={post.communityId}
      community={community}
      owner={owner}
      ownerId={owner?.id ?? community.ownerId}
      ownerImage={owner?.profileImage ?? owner?.profileImageUrl}
      postId={post.id}
      initialTitle={post.title ?? ''}
      initialBody={post.content ?? post.body ?? ''}
      hasExistingImage={Boolean(post.imageUrl)}
      cancelTo={`/community/${encodeURIComponent(post.communityId)}`}
    />
  )
}
