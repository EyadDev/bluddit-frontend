// Profile settings page
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { GetCurrentUserId } from '../../api/AuthAPI'
import useUserRecord from '../../hooks/useUserRecord'
import { GetUserData, UpdateUser } from '../../api/UserAPI'
import Button from '../../components/Button'
import MultiRowTextField from '../../components/MultiRowTextField'
import TextField from '../../components/TextField'

const initialForm = {
  username: '',
  about: '',
}

function SettingsRow({ label, description, controlId, children }) {
  const labelContent = (
    <>
      <span className="settings-row__title">{label}</span>
      {description && <span className="settings-row__description">{description}</span>}
    </>
  )

  return (
    <div className="settings-row">
      {controlId ? (
        <label className="settings-row__label" htmlFor={controlId}>
          {labelContent}
        </label>
      ) : (
        <div className="settings-row__label">{labelContent}</div>
      )}
      <div className="settings-row__control">{children}</div>
    </div>
  )
}

function validate(form) {
  const errors = {}
  const username = form.username.trim()

  if (!username) {
    errors.username = 'Username is required.'
  } else if (username.length < 3 || username.length > 20) {
    errors.username = 'Username must be between 3 and 20 characters.'
  }

  return errors
}

export default function ProfileSettingsPage() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [imageStatus, setImageStatus] = useState('')
  const [imageError, setImageError] = useState('')
  const [userId, setUserId] = useState('')
  const currentUser = useUserRecord(userId)
  const avatar = currentUser?.profileImage || currentUser?.profileImageUrl || ''
  const [imageSaving, setImageSaving] = useState(false)
  const [saving, setSaving] = useState(false)

  // Load the logged-in user's username and bio into the settings form
  useEffect(() => {
    let ignore = false

    async function loadUser() {
      const id = GetCurrentUserId()
      if (!id) return

      setUserId(id)
      const user = await GetUserData(id)

      if (ignore || !user) return

      setForm({
        username: user.username || '',
        about: user.biography || '',
      })
    }

    loadUser()

    return () => {
      ignore = true
    }
  }, [])

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    setForm((currentForm) => ({
      ...currentForm,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setErrors((currentErrors) => ({ ...currentErrors, [name]: undefined }))
    setStatus('')
  }

  async function saveImage(file, remove = false) {
    if (!userId || !currentUser || imageSaving || saving) return
    setImageSaving(true)
    setImageError('')
    setImageStatus('')
    try {
      const data = await UpdateUser({
        username: currentUser.username,
        biography: currentUser.biography ?? '',
        profileImage: file,
        removeProfileImage: remove,
      }, userId)
      if (!data) {
        setImageError('Could not save your profile picture. Please try again.')
        return
      }
      setImageStatus(remove ? 'Profile picture removed.' : 'Profile picture updated.')
    } finally {
      setImageSaving(false)
    }
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setImageError('Choose a JPG, PNG, or WebP image up to 5 MB.')
      setImageStatus('')
      return
    }
    saveImage(file)
  }

  // Save profile details through the user API
  async function handleSubmit(event) {
    event.preventDefault()
    if (saving || imageSaving) return
    const nextErrors = validate(form)

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setStatus('')
      return
    }

    if (!userId) {
      setStatus('Log in to save your profile settings.')
      return
    }

    setErrors({})
    setSaving(true)
    let saved = false
    try {
      const data = await UpdateUser({ username: form.username.trim(), biography: form.about.trim() }, userId)
      saved = Boolean(data)
    } finally {
      setSaving(false)
    }

    if (!saved) {
      setStatus('Could not save changes.')
      return
    }

    setStatus('Your profile settings were saved.')
  }

  return (
    <main className="page-shell">
      <div className="settings-stage">
        <section className="settings-panel" aria-labelledby="settings-heading">
          <header className="settings-panel__header">
            <div>
              <h1 id="settings-heading">Settings</h1>
              <p>Manage your profile.</p>
            </div>
            <Link className="settings-panel__back" to="/profile">
              Back to profile
            </Link>
          </header>

          <form className="settings-form" onSubmit={handleSubmit} noValidate>
            <section className="settings-section">
              <h2>Profile picture</h2>
              <p className="settings-section__description">
                Choose the profile picture shown on your profile and next to your activity.
              </p>

              <div className="settings-media">
                <div className="settings-media__item">
                  <div className="settings-media__identity">
                    <span className="settings-media__avatar">
                      {avatar ? (
                        <img src={avatar} alt="Profile picture preview" />
                      ) : (
                        <span className="settings-media__avatar-empty" aria-hidden="true">
                          +
                        </span>
                      )}
                    </span>
                    <div className="settings-media__identity-body">
                      <span className="settings-media__title">Profile picture</span>
                      <span className="settings-media__description">
                        Shown next to your activity. Square images work best.
                      </span>
                      <div className="settings-media__actions">
                        <label className="interactable button settings-media__upload">
                          Change picture
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            disabled={imageSaving || saving || !currentUser}
                          />
                        </label>
                        {avatar && (
                          <button
                            className="settings-media__remove"
                            type="button"
                            onClick={() => saveImage(null, true)}
                            disabled={imageSaving || saving}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {(imageError || imageStatus) && (
                <p
                  className={`settings-media__feedback${imageError ? ' is-error' : ''}`}
                  role={imageError ? 'alert' : 'status'}
                >
                  {imageError || imageStatus}
                </p>
              )}
            </section>

            <section className="settings-section">
              <h2>Public profile</h2>
              <p className="settings-section__description">
                This information appears on your profile and next to your activity.
              </p>

              <SettingsRow
                label="Username"
                description="Your unique name on Bluddit."
                controlId="settings-username"
              >
                <TextField
                  id="settings-username"
                  className="settings-input"
                  type="text"
                  name="username"
                  autoComplete="username"
                  value={form.username}
                  onChange={handleChange}
                  aria-invalid={errors.username ? 'true' : undefined}
                  aria-describedby={errors.username ? 'settings-username-error' : undefined}
                />
                {errors.username && (
                  <p className="settings-error" id="settings-username-error" role="alert">
                    {errors.username}
                  </p>
                )}
              </SettingsRow>

              <SettingsRow
                label="About you"
                description="A short bio for your profile."
                controlId="settings-about"
              >
                <MultiRowTextField
                  id="settings-about"
                  className="settings-textarea"
                  name="about"
                  rows={4}
                  maxLength={300}
                  placeholder="Tell people a little about yourself"
                  value={form.about}
                  onChange={handleChange}
                />
                <span className="settings-counter">{form.about.length}/300</span>
              </SettingsRow>
            </section>

            <div className="settings-actions">
              {status && (
                <p className="settings-status" role="status">
                  {status}
                </p>
              )}
              <Button text="Save changes" type="submit" disabled={saving || imageSaving} />
            </div>
          </form>
        </section>
      </div>
    </main>
  )
}