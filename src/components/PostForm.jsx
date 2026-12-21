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
  hasExistingImage = false,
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
    if (postType === 'text' && !body.trim() && !(isEdit && hasExistingImage)) {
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
        postType === 'text' ? body.trim() : '',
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
    <div className="page-shell">
      <div className="post-create-page">
        <div className="post-create-page__layout">
          <form className="post-create-page__form" aria-label={isEdit ? 'Edit post' : 'Create post'} onSubmit={handleSubmit}>
            {isEdit && <div className="post-create-page__community">
              <CommunityAvatar src={community?.profileImageUrl} />
              <h1>{community?.name ?? '---'}</h1>
            </div>}

            {!isEdit && <div className="post-create-page__type-controls" role="group" aria-label="Post type">
              <button type="button" className={postType === 'text' ? 'is-active' : ''}
                aria-pressed={postType === 'text'} onClick={() => { setPostType('text'); setImage(null) }}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16M12 5v15M8 20h8" /></svg> Text
              </button>
              <button type="button" className={postType === 'image' ? 'is-active' : ''}
                aria-pressed={postType === 'image'} onClick={() => setPostType('image')}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8" cy="9" r="1.5" /><path d="m4 17 5-5 4 4 3-3 5 5" /></svg> Image
              </button>
            </div>}

            <div className="post-create-page__fields">
              <label className="post-create-page__title-field">
                <TextField
                placeholder="Title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={300}
                required
                readOnly={isEdit}
                />
                <span>{title.length}/300</span>
              </label>
              {postType === 'image' ? (
                <ImageView onFileChange={setImage} />
              ) : (
                <MultiRowTextField
                  placeholder="Body text"
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  maxLength={40000}
                  required
                />
              )}
              {submitError && <p role="alert">{submitError}</p>}
            </div>

            <div className="post-create-page__actions">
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
                    text={isSubmitting ? 'Posting...' : 'Post'}
                    type="submit"
                    disabled={isSubmitting || !community}
                  />
                )}
              </div>
            </div>
          </form>

          <aside className="post-create-page__sidebar">
            {community ? <CommunitySidebar
              name={community?.name ?? '---'}
              description={community?.description ?? '---'}
              memberCount={community?.memberCount ?? '---'}
              rules={community?.rulesList}
              ownerName={owner?.username ?? '---'}
              ownerId={ownerId ?? owner?.id ?? community?.ownerId}
              ownerImage={ownerImage ?? owner?.profileImage ?? owner?.profileImageUrl}
            /> : <section className="post-create-page__help">
              <h2>Posting to Bluddit</h2>
              <p>Choose a community to see its rules before posting.</p>
              <p>Use a clear title and keep your post relevant to the community.</p>
            </section>}
          </aside>
        </div>
      </div>
    </div>
  )
}
