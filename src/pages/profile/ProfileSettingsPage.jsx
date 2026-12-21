// Profile settings page
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { GetCurrentUserId } from '../../api/AuthAPI'
import useUserRecord from '../../hooks/useUserRecord'
import { ChangeUserPassword, GetUserData, UpdateUser } from '../../api/UserAPI'
import Button from '../../components/Button'
import MultiRowTextField from '../../components/MultiRowTextField'
import TextField from '../../components/TextField'

const tabs = [
  { id: 'account', label: 'Account' },
  { id: 'profile', label: 'Profile' },
]

const initialForm = {
  username: '',
  displayName: '',
  about: '',
  currentPassword: '',
  password: '',
  confirmPassword: '',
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

function validate(tab, form) {
  const errors = {}
  const username = form.username.trim()

  if (tab === 'account') {
    if (form.currentPassword || form.password || form.confirmPassword) {
      if (!form.currentPassword) {
        errors.currentPassword = 'Enter your current password.'
      }

      if (!form.password) {
        errors.password = 'Enter a new password.'
      } else if (form.password.length < 8) {
        errors.password = 'Password must be at least 8 characters.'
      }

      if (!form.confirmPassword) {
        errors.confirmPassword = 'Please re-enter your new password.'
      } else if (form.confirmPassword !== form.password) {
        errors.confirmPassword = 'Passwords do not match.'
      }
    }
  }

  if (tab === 'profile') {
    if (!username) {
      errors.username = 'Username is required.'
    } else if (username.length < 3 || username.length > 20) {
      errors.username = 'Username must be between 3 and 20 characters.'
    }
  }

  return errors
}

export default function ProfileSettingsPage() {
  const [searchParams] = useSearchParams()
  const requestedTab = searchParams.get('tab')
  const [activeTab, setActiveTab] = useState(() =>
    tabs.some((tab) => tab.id === requestedTab) ? requestedTab : 'account',
  )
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

      setForm((currentForm) => ({
        ...currentForm,
        username: user.username || '',
        about: user.biography || '',
      }))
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

  function handleTabChange(tabId) {
    setActiveTab(tabId)
    setErrors({})
    setStatus('')
    setImageStatus('')
    setImageError('')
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

  // Save profile details or a password change through the user API
  async function handleSubmit(event) {
    event.preventDefault()
    if (saving || imageSaving) return
    const nextErrors = validate(activeTab, form)

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setStatus('')
      return
    }

    setErrors({})
    let saved = true

    if (activeTab === 'profile') {
      if (!userId) {
        setStatus('Log in to save your profile settings.')
        return
      }

      setSaving(true)
      try {
        const data = await UpdateUser({ username: form.username.trim(), biography: form.about.trim() }, userId)
        saved = Boolean(data)
      } finally {
        setSaving(false)
      }
    } else if (activeTab === 'account' && form.password) {
      if (!userId) {
        setStatus('Log in to change your password.')
        return
      }

      const data = await ChangeUserPassword(userId, form.currentPassword, form.password)
      saved = Boolean(data)
    }

    if (!saved) {
      setStatus('Could not save changes.')
      return
    }

    setForm((currentForm) => ({
      ...currentForm,
      currentPassword: '',
      password: '',
      confirmPassword: '',
    }))
    const activeLabel = tabs.find((tab) => tab.id === activeTab)?.label || 'Profile'
    setStatus(`Your ${activeLabel.toLowerCase()} settings were saved.`)
  }

  return (
    <main className="page-shell">
      <div className="settings-stage">
        <section className="settings-panel" aria-labelledby="settings-heading">
          <header className="settings-panel__header">
            <div>
              <h1 id="settings-heading">Settings</h1>
              <p>Manage your account and profile.</p>
            </div>
            <Link className="settings-panel__back" to="/profile">
              Back to profile
            </Link>
          </header>

          <nav className="settings-tabs" role="tablist" aria-label="Settings sections">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                id={`settings-tab-${tab.id}`}
                className={`settings-tabs__tab${activeTab === tab.id ? ' is-active' : ''}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`settings-panel-${tab.id}`}
                onClick={() => handleTabChange(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <form className="settings-form" onSubmit={handleSubmit} noValidate>
            <div
              id={`settings-panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`settings-tab-${activeTab}`}
            >
              {activeTab === 'account' && (
                <section className="settings-section">
                  <h2>General</h2>
                  <p className="settings-section__description">
                    These details are used to sign in and secure your account.
                  </p>

                  <SettingsRow
                    label="Password"
                    description="Leave all fields blank to keep your current password."
                    controlId="settings-current-password"
                  >
                    <div className="settings-field-stack">
                      <TextField
                        id="settings-current-password"
                        className="settings-input"
                        type="password"
                        name="currentPassword"
                        placeholder="Current password"
                        autoComplete="current-password"
                        value={form.currentPassword}
                        onChange={handleChange}
                        aria-invalid={errors.currentPassword ? 'true' : undefined}
                        aria-describedby={
                          errors.currentPassword ? 'settings-current-password-error' : undefined
                        }
                      />
                      {errors.currentPassword && (
                        <p
                          className="settings-error"
                          id="settings-current-password-error"
                          role="alert"
                        >
                          {errors.currentPassword}
                        </p>
                      )}
                      <TextField
                        id="settings-password"
                        className="settings-input"
                        type="password"
                        name="password"
                        placeholder="New password"
                        autoComplete="new-password"
                        value={form.password}
                        onChange={handleChange}
                        aria-invalid={errors.password ? 'true' : undefined}
                        aria-describedby={errors.password ? 'settings-password-error' : undefined}
                      />
                      <TextField
                        className="settings-input"
                        type="password"
                        name="confirmPassword"
                        placeholder="Re-enter new password"
                        autoComplete="new-password"
                        aria-label="Re-enter new password"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        aria-invalid={errors.confirmPassword ? 'true' : undefined}
                        aria-describedby={
                          errors.confirmPassword ? 'settings-confirm-password-error' : undefined
                        }
                      />
                      {errors.password && (
                        <p className="settings-error" id="settings-password-error" role="alert">
                          {errors.password}
                        </p>
                      )}
                      {errors.confirmPassword && (
                        <p
                          className="settings-error"
                          id="settings-confirm-password-error"
                          role="alert"
                        >
                          {errors.confirmPassword}
                        </p>
                      )}
                    </div>
                  </SettingsRow>
                </section>
              )}

              {activeTab === 'profile' && (
                <>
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
                      label="Display name"
                      description="Shown next to your posts. Optional."
                      controlId="settings-display-name"
                    >
                      <TextField
                        id="settings-display-name"
                        className="settings-input"
                        type="text"
                        name="displayName"
                        maxLength={50}
                        value={form.displayName}
                        onChange={handleChange}
                      />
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
                </>
              )}


            </div>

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
