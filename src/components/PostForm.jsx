import { useState } from 'react'
import { useNavigate } from 'react-router'
import Button from './Button'
import CommunityAvatar from './CommunityAvatar'
import CommunitySidebar from './CommunitySidebar'
import ImageView from './ImageView'
import MultiRowTextField from './MultiRowTextField'
import TextField from './TextField'
import { CreatePost, UpdatePost } from '../api/PostAPI'

export default function PostForm({
  mode = 'create',
  communityId,
  community,
  owner,
  ownerId,
  ownerImage,
  postId,
  initialTitle = '',
  initialBody = '',
  cancelTo = '/',
}) {
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const [postType, setPostType] = useState('text')
  const [title, setTitle] = useState(initialTitle)
  const [body, setBody] = useState(initialBody)
  const [image, setImage] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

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
      if (isEdit) {
        const updatedPost = await UpdatePost(
          postId,
          initialTitle,
          body.trim(),
          { image: postType === 'image' ? image : undefined },
        )

        if (!updatedPost) {
          setSubmitError('Could not save your changes. Please try again.')
          return
        }

        navigate(`/post/${encodeURIComponent(postId)}`)
        return
      }

      const createdPost = await CreatePost(
        communityId,
        title.trim(),
        postType === 'text' ? body.trim() : 'e',
        postType === 'image' ? image : undefined,
      )

      if (!createdPost?.id) {
        setSubmitError('The server did not return the created post.')
        return
      }

      navigate(`/post/${encodeURIComponent(createdPost.id)}`)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Could not save the post.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-shell">
      <div className="post-create-page">
        <div className="post-create-page__layout">
          <form className="post-create-page__form" aria-label={isEdit ? 'Edit post' : 'Create post'} onSubmit={handleSubmit}>
            <div className="post-create-page__community">
              <CommunityAvatar src={community?.profileImageUrl} />
              <h1>{community?.name ?? '---'}</h1>
            </div>

            <div className="post-create-page__fields">
              <TextField
                placeholder="Post title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={300}
                required
                readOnly={isEdit}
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
              {!isEdit && (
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
              )}
              <div className={`post-create-page__action-buttons${isEdit ? ' is-editing' : ''}`}>
                {isEdit ? (
                  <>
                  <Button text="Cancel" type="button" onClick={() => navigate(cancelTo)} />
                  <Button
                    text={isSubmitting ? 'Saving...' : 'Save'}
                    type="submit"
                    disabled={isSubmitting}
                  />
                  </>
                ) : (
                  <Button
                    text={isSubmitting ? 'Adding...' : 'Add Post'}
                    type="submit"
                    disabled={isSubmitting || !community}
                  />
                )}
              </div>
            </div>
          </form>

          <aside className="post-create-page__sidebar">
            <CommunitySidebar
              name={community?.name ?? '---'}
              description={community?.description ?? '---'}
              memberCount={community?.memberCount ?? '---'}
              rules={community?.rulesList}
              ownerName={owner?.username ?? '---'}
              ownerId={ownerId ?? owner?.id ?? community?.ownerId}
              ownerImage={ownerImage ?? owner?.profileImage ?? owner?.profileImageUrl}
            />
          </aside>
        </div>
      </div>
    </main>
  )
}
