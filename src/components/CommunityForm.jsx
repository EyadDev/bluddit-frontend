import { useState } from 'react'
import { Link } from 'react-router'
import Button from './Button'
import MultiRowTextField from './MultiRowTextField'
import TextField from './TextField'
import communityIcon from '../assets/Community.png'

const communityTypes = [
  {
    id: 'public',
    title: 'Public',
    description: 'Anyone can view, post, and comment in this community.',
  },
  {
    id: 'restricted',
    title: 'Restricted',
    description: 'Anyone can view, but only approved users can post and comment.',
  },
  {
    id: 'private',
    title: 'Private',
    description: 'Only approved users can view and contribute.',
  },
]

const topics = [
  'Art',
  'Business & Finance',
  'Education & Career',
  'Food & Drinks',
  'Games',
  'Health',
  'Movies & TV',
  'Music',
  'News & Politics',
  'Reading & Writing',
  'Sciences',
  'Sports',
  'Technology',
  'Wellness',
]

function validate(form) {
  const errors = {}
  const name = form.name.trim()
  const description = form.description.trim()

  if (!name) {
    errors.name = 'Community name is required.'
  } else if (name.length < 3 || name.length > 21) {
    errors.name = 'Community name must be between 3 and 21 characters.'
  } else if (!/^[a-zA-Z0-9_]+$/.test(name)) {
    errors.name = 'Use only letters, numbers, and underscores.'
  }

  if (!description) {
    errors.description = 'Description is required.'
  } else if (description.length > 500) {
    errors.description = 'Description must be 500 characters or fewer.'
  }

  if (!form.topic) {
    errors.topic = 'Choose a topic for your community.'
  }

  return errors
}

export default function CommunityForm({ mode = 'create', initialValues, cancelTo = '/' }) {
  const isEdit = mode === 'edit'
  const [form, setForm] = useState(() => ({
    name: '',
    description: '',
    type: 'public',
    topic: '',
    ...(initialValues || {}),
  }))
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')

  const selectedType = communityTypes.find((type) => type.id === form.type)?.title || 'Public'

  function handleChange(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
    setErrors((currentErrors) => ({ ...currentErrors, [name]: undefined }))
    setStatus('')
  }

  function handleTopicChange(topic) {
    setForm((currentForm) => ({ ...currentForm, topic }))
    setErrors((currentErrors) => ({ ...currentErrors, topic: undefined }))
    setStatus('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(form)

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setStatus('')
      return
    }

    setErrors({})
    setStatus(isEdit ? 'Community updated.' : 'Community created.')
  }

  return (
    <main className="page-shell">
      <div className="community-form-page">
        <header className="community-form-page__header">
          <h1>{isEdit ? 'Edit community' : 'Create a community'}</h1>
          <p>
            {isEdit
              ? 'Update how your community appears to visitors.'
              : 'Set up your community and invite people to join.'}
          </p>
        </header>

        <form className="community-form" onSubmit={handleSubmit} noValidate>
          <div className="community-form__layout">
            <div className="community-form__main">
              <section className="community-form__section">
                <h2>Tell us about your community</h2>
                <p className="community-form__section-description">
                  A name and description help people understand what your community is about.
                </p>

                <div className="community-form__field">
                  <div className="community-form__label-row">
                    <label className="community-form__label" htmlFor="community-name">
                      Community name
                    </label>
                    <span className="community-form__counter">{form.name.length}/21</span>
                  </div>
                  <TextField
                    id="community-name"
                    className="community-form__input"
                    type="text"
                    name="name"
                    placeholder="communityname"
                    maxLength={21}
                    value={form.name}
                    onChange={handleChange}
                    aria-invalid={errors.name ? 'true' : undefined}
                    aria-describedby={errors.name ? 'community-name-error' : undefined}
                  />
                  {errors.name ? (
                    <p className="community-form__error" id="community-name-error" role="alert">
                      {errors.name}
                    </p>
                  ) : (
                    <p className="community-form__hint">
                      Letters, numbers, and underscores only.
                    </p>
                  )}
                </div>

                <div className="community-form__field">
                  <div className="community-form__label-row">
                    <label className="community-form__label" htmlFor="community-description">
                      Description
                    </label>
                    <span className="community-form__counter">
                      {form.description.length}/500
                    </span>
                  </div>
                  <MultiRowTextField
                    id="community-description"
                    className="community-form__textarea"
                    name="description"
                    rows={5}
                    maxLength={500}
                    placeholder="What is your community about?"
                    value={form.description}
                    onChange={handleChange}
                    aria-invalid={errors.description ? 'true' : undefined}
                    aria-describedby={
                      errors.description ? 'community-description-error' : undefined
                    }
                  />
                  {errors.description && (
                    <p
                      className="community-form__error"
                      id="community-description-error"
                      role="alert"
                    >
                      {errors.description}
                    </p>
                  )}
                </div>
              </section>

              <section className="community-form__section">
                <h2>What kind of community is this?</h2>
                <p className="community-form__section-description">
                  Decide who can view and contribute to your community.
                </p>

                <div className="community-type-list" role="radiogroup" aria-label="Community type">
                  {communityTypes.map((communityType) => (
                    <label
                      key={communityType.id}
                      className={`community-type${form.type === communityType.id ? ' is-selected' : ''}`}
                    >
                      <span className="community-type__text">
                        <strong>{communityType.title}</strong>
                        <span>{communityType.description}</span>
                      </span>
                      <input
                        className="community-type__input"
                        type="radio"
                        name="type"
                        value={communityType.id}
                        checked={form.type === communityType.id}
                        onChange={handleChange}
                      />
                      <span className="community-type__radio" aria-hidden="true" />
                    </label>
                  ))}
                </div>
              </section>

              <section className="community-form__section">
                <h2>What will your community be about?</h2>
                <p className="community-form__section-description">
                  Choose a topic to help people discover your community.
                </p>

                <div className="community-topics" role="group" aria-label="Community topic">
                  {topics.map((topic) => (
                    <button
                      key={topic}
                      className={`community-topic${form.topic === topic ? ' is-selected' : ''}`}
                      type="button"
                      aria-pressed={form.topic === topic}
                      onClick={() => handleTopicChange(topic)}
                    >
                      {topic}
                    </button>
                  ))}
                </div>

                {errors.topic && (
                  <p className="community-form__error" role="alert">
                    {errors.topic}
                  </p>
                )}
              </section>

              {status && (
                <p className="community-form__status" role="status">
                  {status}
                </p>
              )}

              <div className="community-form__actions">
                <Link className="community-form__cancel" to={cancelTo}>
                  Cancel
                </Link>
                <Button
                  text={isEdit ? 'Save changes' : 'Create community'}
                  type="submit"
                />
              </div>
            </div>

            <aside className="community-form__preview">
              <p className="community-form__preview-label">Community preview</p>
              <div className="community-preview">
                <div className="community-preview__banner" aria-hidden="true" />
                <img className="community-preview__icon" src={communityIcon} alt="" />
                <div className="community-preview__body">
                  <h2>b/{form.name.trim() || '---'}</h2>
                  <p className="community-preview__meta">
                    --- members &middot; {selectedType}
                  </p>
                  <p className="community-preview__description">
                    {form.description.trim() || '---'}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </main>
  )
}