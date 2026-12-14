import Button from '../../components/Button'
import CommunityAvatar from '../../components/CommunityAvatar'
import CommunitySidebar from '../../components/CommunitySidebar'
import MultiRowTextField from '../../components/MultiRowTextField'
import TextField from '../../components/TextField'
import '../../styles/community.css'
import '../../styles/post-create.css'

export default function PostCreatePage() {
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
              <MultiRowTextField placeholder="Write your post..." />
            </div>

            <div className="post-create-page__actions">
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
