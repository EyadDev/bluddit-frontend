// Profile settings page - edits account, profile, and viewing preferences
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import useProfileAssets, { setProfileAsset } from '../../hooks/useProfileAssets'
import { ChangeUserPassword, GetUserData, UpdateUser } from '../../api/UserAPI'
import Button from '../../components/Button'
import MultiRowTextField from '../../components/MultiRowTextField'
import TextField from '../../components/TextField'

const tabs = [
  { id: 'account', label: 'Account' },
  { id: 'profile', label: 'Profile' },
  { id: 'preferences', label: 'Preferences' },
]

const initialForm = {
  email: '',
  username: '',
  displayName: '',
  about: '',
  currentPassword: '',
  password: '',
  confirmPassword: '',
  autoplay: false,
  emailUpdates: false,
}

// Read the logged-in user's ID from the JWT stored in sessionStorage
function getUserId() {
  try {
    const token = sessionStorage.getItem('authToken')
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=')))
    const key = Object.keys(payload).find((name) => /nameidentifier|nameid/i.test(name))
    return key ? payload[key] : ''
  } catch {
    return ''
  }
}

const IMAGE_LIMITS = {
  avatar: { width: 512, height: 512, label: 'Profile picture' },
  banner: { width: 1600, height: 640, label: 'Banner' },
}

function readImageFile(file, maxWidth, maxHeight) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onerror = () => reject(new Error('Could not read that file.'))

    reader.onload = () => {
      const image = new Image()

      image.onerror = () => reject(new Error('That file is not a valid image.'))

      image.onload = () => {
        const scale = Math.min(1, maxWidth / image.width, maxHeight / image.height)
        const width = Math.max(1, Math.round(image.width * scale))
        const height = Math.max(1, Math.round(image.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const context = canvas.getContext('2d')
        if (!context) {
          resolve(String(reader.result))
          return
        }

        context.drawImage(image, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }

      image.src = String(reader.result)
    }

    reader.readAsDataURL(file)
  })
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
  const email = form.email.trim()
  const username = form.username.trim()

  if (tab === 'account') {
    if (!email) {
      errors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address.'
    }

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
  const { avatar, banner } = useProfileAssets()

  // Load the logged-in user's username and bio into the settings form
  useEffect(() => {
    let ignore = false

    async function loadUser() {
      const id = getUserId()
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

  async function handleImageChange(event, kind) {
    const input = event.target
    const file = input.files?.[0]
    input.value = ''

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setImageError('Choose an image file such as JPG, PNG, or GIF.')
      setImageStatus('')
      return
    }

    if (file.size > 8 * 1024 * 1024) {
      setImageError('That image is larger than 8 MB.')
      setImageStatus('')
      return
    }

    const limit = IMAGE_LIMITS[kind]

    try {
      const dataUrl = await readImageFile(file, limit.width, limit.height)
      setProfileAsset(kind, dataUrl)
      setImageError('')
      setImageStatus(`${limit.label} updated.`)
    } catch {
      setImageError('Could not load that image. Try a different file.')
      setImageStatus('')
    }
  }

  function handleImageRemove(kind) {
    setProfileAsset(kind, '')
    setImageError('')
    setImageStatus(`${IMAGE_LIMITS[kind].label} removed.`)
  }

  // Save profile details or a password change through the user API
  async function handleSubmit(event) {
    event.preventDefault()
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

      const data = await UpdateUser(userId, form.username.trim(), form.about.trim())
      saved = Boolean(data)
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
              <p>Manage your account, profile, and viewing preferences.</p>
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
                    label="Email address"
                    description="Used for login and account recovery."
                    controlId="settings-email"
                  >
                    <TextField
                      id="settings-email"
                      className="settings-input"
                      type="email"
                      name="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={handleChange}
                      aria-invalid={errors.email ? 'true' : undefined}
                      aria-describedby={errors.email ? 'settings-email-error' : undefined}
                    />
                    {errors.email && (
                      <p className="settings-error" id="settings-email-error" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </SettingsRow>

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
                    <h2>Profile images</h2>
                    <p className="settings-section__description">
                      Choose the banner and profile picture shown on your profile. Images are saved
                      in this browser.
                    </p>

                    <div className="settings-media">
                      <div className="settings-media__item">
                        <div
                          className="settings-media__banner"
                          style={banner ? { backgroundImage: `url("${banner}")` } : undefined}
                        >
                          {!banner && (
                            <span className="settings-media__empty">No banner selected</span>
                          )}
                        </div>
                        <div className="settings-media__meta">
                          <div>
                            <span className="settings-media__title">Banner</span>
                            <span className="settings-media__description">
                              Appears at the top of your profile card.
                            </span>
                          </div>
                          <div className="settings-media__actions">
                            <label className="interactable button settings-media__upload">
                              Change banner
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(event) => handleImageChange(event, 'banner')}
                              />
                            </label>
                            {banner && (
                              <button
                                className="settings-media__remove"
                                type="button"
                                onClick={() => handleImageRemove('banner')}
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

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
                                  onChange={(event) => handleImageChange(event, 'avatar')}
                                />
                              </label>
                              {avatar && (
                                <button
                                  className="settings-media__remove"
                                  type="button"
                                  onClick={() => handleImageRemove('avatar')}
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

              {activeTab === 'preferences' && (
                <section className="settings-section">
                  <h2>Viewing preferences</h2>
                  <p className="settings-section__description">
                    Choose how Bluddit looks and behaves for you.
                  </p>

                  <SettingsRow
                    label="Autoplay media"
                    description="Play videos automatically while you browse."
                  >
                    <label className="settings-toggle">
                      <input
                        type="checkbox"
                        name="autoplay"
                        checked={form.autoplay}
                        onChange={handleChange}
                        aria-label="Autoplay media"
                      />
                      <span className="settings-toggle__track" aria-hidden="true" />
                    </label>
                  </SettingsRow>

                  <SettingsRow
                    label="Email updates"
                    description="Receive occasional updates about Bluddit."
                  >
                    <label className="settings-toggle">
                      <input
                        type="checkbox"
                        name="emailUpdates"
                        checked={form.emailUpdates}
                        onChange={handleChange}
                        aria-label="Email updates"
                      />
                      <span className="settings-toggle__track" aria-hidden="true" />
                    </label>
                  </SettingsRow>
                </section>
              )}
            </div>

            <div className="settings-actions">
              {status && (
                <p className="settings-status" role="status">
                  {status}
                </p>
              )}
              <Button text="Save changes" type="submit" />
            </div>
          </form>
        </section>
      </div>
    </main>
  )
}