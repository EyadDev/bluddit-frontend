// Shared create/edit community form with live preview
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { CreateCommunity, UpdateCommunity } from '../api/CommunityAPI'
import Button from './Button'
import MultiRowTextField from './MultiRowTextField'
import TextField from './TextField'
import communityIcon from '../assets/Community.png'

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

  return errors
}

export default function CommunityForm({ mode = 'create', communityId, initialValues, cancelTo = '/' }) {
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const [form, setForm] = useState(() => ({
    name: '',
    description: '',
    ...(initialValues || {}),
  }))
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
    setErrors((currentErrors) => ({ ...currentErrors, [name]: undefined }))
    setStatus('')
  }

  // Send the community to the API and open its page when done
  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = validate(form)

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setStatus('')
      return
    }

    setErrors({})
    setIsSubmitting(true)

    try {
      if (isEdit) {
        const updated = await UpdateCommunity(communityId, form.name.trim(), form.description.trim())
        if (!updated) {
          setStatus('Could not update community.')
          return
        }
        setStatus('Community updated.')
        navigate(`/community/${encodeURIComponent(communityId)}`)
        return
      }

      const newId = await CreateCommunity(form.name.trim(), form.description.trim())

      if (!newId) {
        setStatus('Could not create community.')
        return
      }

      setStatus('Community created.')
      navigate(`/community/${encodeURIComponent(newId)}`)
    } finally {
      setIsSubmitting(false)
    }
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
                  disabled={isSubmitting}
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
                  <p className="community-preview__meta">--- members</p>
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