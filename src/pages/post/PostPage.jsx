import CommunitySidebar from '../../components/CommunitySidebar'
import PostActions from '../../components/PostActions'
import DropDown from '../../components/DropDown'
import TextField from '../../components/TextField'
import communityImage from '../../assets/Community.png'
import '../../styles/post.css'

export default function PostPage() {
  return (
    <main className="page-shell">
      <div className="post-page">
        <div className="post-page__layout">
          <article className="post-page__post">
            <header className="post-page__header">
              <img
                className="avatar post-page__community-icon"
                src={communityImage}
                alt=""
                aria-hidden="true"
              />
              <div className="post-page__community-details">
                <div className="post-page__community-line">
                  <h2>---</h2>
                  <time>---</time>
                </div>
                <span className="post-page__author">---</span>
              </div>
            </header>

            <h1 className="post-page__title">---</h1>

            <div className="post-page__content">---</div>

            <PostActions
              positiveVotes={null}
              negativeVotes={null}
              replyCount={null}
              itemType="post"
              showClanker
            />
            <div className="post-page__controls">
              <DropDown
                options={['Best', 'New', 'Old']}
                ariaLabel="Sort replies"
              />
              <TextField placeholder="Write your comment..." />
            </div>

            <section className="post-page__comments" aria-label="Comments">
              <p>---</p>
            </section>
          </article>

          <aside className="post-page__sidebar">
            <CommunitySidebar
              name="---"
              description="---"
              memberCount="---"
              rules={[]}
              ownerName="---"
            />
          </aside>
        </div>
      </div>
    </main>
  )
}
