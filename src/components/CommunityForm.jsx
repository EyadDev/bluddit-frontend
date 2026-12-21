// Shared create/edit community form with live preview
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { CreateCommunity, UpdateCommunity } from '../api/CommunityAPI'
import Button from './Button'
import MultiRowTextField from './MultiRowTextField'
import TextField from './TextField'
import { GetCurrentUserId } from '../api/AuthAPI'
import { formatCommunityRule, parseCommunityRule } from '../utils/communityRules'
import '../styles/community-create.css'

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
  if (form.rules.length > 20 || form.rules.some((rule) => !rule.title.trim() || formatCommunityRule(rule).length > 500)) {
    errors.rules = 'Give each rule a title and keep its title and description within 500 characters.'
  }

  return errors
}

export default function CommunityForm({ mode = 'create', communityId, initialValues, cancelTo = '/' }) {
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const [form, setForm] = useState(() => ({
    name: initialValues?.name ?? '',
    description: initialValues?.description ?? '',
    rules: Array.isArray(initialValues?.rules) ? initialValues.rules.map(parseCommunityRule) : [],
  }))
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [images, setImages] = useState({ banner: {}, profile: {} })
  const [imageErrors, setImageErrors] = useState({})

  function handleChange(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
    setErrors((currentErrors) => ({ ...currentErrors, [name]: undefined }))
    setStatus('')
  }

  function changeRule(index, field, value) {
    setForm((current) => ({
      ...current,
      rules: current.rules.map((rule, i) => i === index ? { ...rule, [field]: value } : rule),
    }))
    setErrors((current) => ({ ...current, rules: undefined }))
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
    if (Object.values(imageErrors).some(Boolean)) {
      setStatus('Check the selected images before saving.')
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
          rulesList: form.rules.map(formatCommunityRule),
          bannerImage: images.banner.file,
          profileImage: images.profile.file,
          removeBannerImage: images.banner.remove,
          removeProfileImage: images.profile.remove,
        })
        if (!updated) {
          setStatus('Could not update community.')
          return
        }
        setStatus('Community updated.')
        navigate(`/community/${encodeURIComponent(communityId)}`)
        return
      }

      const newId = await CreateCommunity(form.name.trim(), form.description.trim(), {
        rulesList: form.rules.map(formatCommunityRule),
        bannerImage: images.banner.file,
        profileImage: images.profile.file,
      })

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

                <div className="community-form__images">
                  {['banner', 'profile'].map((kind) => <CommunityImageField
                    key={kind}
                    kind={kind}
                    initialUrl={initialValues?.[`${kind}ImageUrl`]}
                    value={images[kind]}
                    error={imageErrors[kind]}
                    onChange={(value, error = '') => {
                      setImages((current) => ({ ...current, [kind]: value }))
                      setImageErrors((current) => ({ ...current, [kind]: error }))
                      setStatus('')
                    }}
                    onError={(error) => setImageErrors((current) => ({ ...current, [kind]: error }))}
                  />)}
                </div>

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
                <div className="community-form__field community-rules">
                  <div className="community-form__section-header">
                    <div>
                      <h2>Rules and guidelines</h2>
                      <p className="community-form__section-description">
                        Set expectations for members. Add a short rule and an optional explanation.
                      </p>
                    </div>
                    <span className="community-form__section-count">{form.rules.length}/20</span>
                  </div>
                  {form.rules.length === 0 && (
                    <p className="community-rules__empty">No rules yet.</p>
                  )}
                  {form.rules.map((rule, index) => (
                    <div className="community-rule" key={index}>
                      <div className="community-rule__header">
                        <span className="community-rule__number">Rule {index + 1}</span>
                        <button
                          className="community-rule__remove"
                          type="button"
                          onClick={() => setForm((current) => ({
                            ...current, rules: current.rules.filter((_, i) => i !== index),
                          }))}
                        >Remove</button>
                      </div>
                      <div className="community-rule__field">
                        <label className="community-form__label" htmlFor={`rule-title-${index}`}>Rule title</label>
                        <TextField
                          id={`rule-title-${index}`}
                          className="community-form__input"
                          placeholder="e.g. Be respectful"
                          maxLength={500}
                          value={rule.title}
                          onChange={(event) => changeRule(index, 'title', event.target.value)}
                        />
                      </div>
                      <div className="community-rule__field">
                        <label className="community-form__label" htmlFor={`rule-description-${index}`}>
                          Description <span className="community-form__optional">Optional</span>
                        </label>
                        <MultiRowTextField
                          id={`rule-description-${index}`}
                          className="community-form__textarea community-rule__textarea"
                          placeholder="Explain what this rule means"
                          rows={2}
                          maxLength={Math.max(0, 499 - rule.title.trim().length)}
                          value={rule.description}
                          onChange={(event) => changeRule(index, 'description', event.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                  <button className="community-rules__add" type="button" disabled={form.rules.length >= 20} onClick={() =>
                    setForm((current) => ({ ...current, rules: [...current.rules, { title: '', description: '' }] }))
                  }>+ Add rule</button>
                  {errors.rules && <p className="community-form__error" role="alert">{errors.rules}</p>}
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

          </div>
        </form>
      </div>
    </main>
  )
}

function CommunityImageField({ kind, initialUrl, value, error, onChange, onError }) {
  const input = useRef(null)
  const objectUrl = useRef('')
  const [preview, setPreview] = useState('')
  const label = kind === 'banner' ? 'Banner image' : 'Profile picture'
  const src = preview || (value.remove ? '' : initialUrl)

  useEffect(() => () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
  }, [])

  function clearPreview() {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    objectUrl.current = ''
    setPreview('')
  }

  function selectFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || !file.size || file.size > 5 * 1024 * 1024) {
      onError('Choose a JPG, PNG, or WebP image up to 5 MB.')
      return
    }
    clearPreview()
    objectUrl.current = URL.createObjectURL(file)
    setPreview(objectUrl.current)
    onChange({ file, remove: false })
  }

  return <div className={`community-image-field community-image-field--${kind}`}>
    <div className="community-image-field__preview">
      {src ? <img src={src} alt={`${label} preview`} /> : <span>{kind === 'banner' ? 'Banner' : 'PFP'}</span>}
    </div>
    <div className="community-image-field__controls">
      <strong>{label}</strong>
      <small>JPG, PNG or WebP · up to 5 MB</small>
      <div className="community-image-field__buttons">
        <button type="button" onClick={() => input.current?.click()}>{src ? 'Change' : 'Upload'}</button>
        {src && <button type="button" onClick={() => {
          clearPreview()
          onChange({ remove: Boolean(initialUrl) })
        }}>Remove</button>}
        {(value.file || value.remove) && <button type="button" onClick={() => {
          clearPreview()
          onChange({})
        }}>Undo</button>}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={selectFile} />
      {error && <p role="alert" className="community-form__error">{error}{' '}
        <button type="button" onClick={() => onChange(value)}>Dismiss</button>
      </p>}
    </div>
  </div>
}
