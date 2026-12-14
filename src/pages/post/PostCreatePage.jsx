import { useState } from 'react'
import Button from '../../components/Button'
import CommunityAvatar from '../../components/CommunityAvatar'
import CommunitySidebar from '../../components/CommunitySidebar'
import ImageView from '../../components/ImageView'
import MultiRowTextField from '../../components/MultiRowTextField'
import TextField from '../../components/TextField'
import '../../styles/community.css'
import '../../styles/post-create.css'

export default function PostCreatePage() {
  const [postType, setPostType] = useState('text')

  return (
    <main className="page-shell">
      <div className="post-create-page">
        <div className="post-create-page__layout">
          <section className="post-create-page__form" aria-label="Create post">
            <div className="post-create-page__community">
              <CommunityAvatar />
              <h1>r/default</h1>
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
              name="r/default"
              description="Default community description."
              memberCount="0"
              rules={[
                'Be respectful.',
                'Keep posts relevant.',
                'No spam.',
              ]}
              ownerName="u/community-founder"
            />
          </aside>
        </div>
      </div>
    </main>
  )
}
