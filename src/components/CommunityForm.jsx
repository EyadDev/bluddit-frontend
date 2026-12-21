// Shared create/edit community form with live preview
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { CreateCommunity, UpdateCommunity } from '../api/CommunityAPI'
import Button from './Button'
import MultiRowTextField from './MultiRowTextField'
import TextField from './TextField'
import { GetCurrentUserId } from '../api/AuthAPI'

function validate(form) {
  const errors = {}
  const name = form.name.trim()
  const description = form.description.trim()

  if (!name) {
    errors.name = 'Community name is required.'
  } else if (name.length > 100) {
    errors.name = 'Community name must be 100 characters or fewer.'
  }

  if (description.length > 500) {
    errors.description = 'Description must be 500 characters or fewer.'
  }
  if (form.rules.length > 20 || form.rules.some((rule) => !rule.trim() || rule.trim().length > 500)) {
    errors.rules = 'Enter up to 20 non-empty rules of 500 characters each.'
  }

  return errors
}

export default function CommunityForm({ mode = 'create', communityId, initialValues, cancelTo = '/' }) {
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const [form, setForm] = useState(() => ({
    name: initialValues?.name ?? '',
    description: initialValues?.description ?? '',
    rules: Array.isArray(initialValues?.rules) ? initialValues.rules : [],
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
    if (!GetCurrentUserId()) {
      navigate('/login')
      return
    }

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
        const updated = await UpdateCommunity(communityId, form.name.trim(), form.description.trim(), {
          rulesList: form.rules.map((rule) => rule.trim()),
        })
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
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not save the community.')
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
                    <span className="community-form__counter">{form.name.length}/100</span>
                  </div>
                  <TextField
                    id="community-name"
                    className="community-form__input"
                    type="text"
                    name="name"
                    placeholder="communityname"
                    maxLength={100}
                    value={form.name}
                    onChange={handleChange}
                    aria-invalid={errors.name ? 'true' : undefined}
                    aria-describedby={errors.name ? 'community-name-error' : undefined}
                  />
                  {errors.name && (
                    <p className="community-form__error" id="community-name-error" role="alert">
                      {errors.name}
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
                {isEdit && (
                  <div className="community-form__field">
                    <h2>Community rules</h2>
                    {form.rules.map((rule, index) => (
                      <div key={index}>
                        <label htmlFor={`community-rule-${index}`}>Rule {index + 1}</label>
                        <TextField
                          id={`community-rule-${index}`}
                          value={rule}
                          maxLength={500}
                          onChange={(event) => setForm((current) => ({
                            ...current, rules: current.rules.map((r, i) => i === index ? event.target.value : r),
                          }))}
                        />
                        <button type="button" onClick={() => setForm((current) => ({
                          ...current, rules: current.rules.filter((_, i) => i !== index),
                        }))}>Remove</button>
                      </div>
                    ))}
                    <button type="button" disabled={form.rules.length >= 20} onClick={() =>
                      setForm((current) => ({ ...current, rules: [...current.rules, ''] }))
                    }>Add rule</button>
                    {errors.rules && <p role="alert">{errors.rules}</p>}
                  </div>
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
                  disabled={isSubmitting}
                />
              </div>
            </div>

          </div>
        </form>
      </div>
    </main>
  )
}
