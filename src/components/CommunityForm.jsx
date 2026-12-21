// Shared create/edit community form with rules editor and live preview
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { CreateCommunity, UpdateCommunity } from '../api/CommunityAPI'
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

const MAX_RULES = 15
const RULE_TITLE_LIMIT = 100
const RULE_DESCRIPTION_LIMIT = 500

let ruleIdCounter = 0

function createRuleId() {
  ruleIdCounter += 1
  return `community-rule-${ruleIdCounter}`
}

function normalizeRule(rule) {
  if (typeof rule === 'string') {
    return { id: createRuleId(), title: rule, description: '' }
  }

  return {
    id: rule.id || createRuleId(),
    title: rule.title || '',
    description: rule.description || '',
  }
}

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

  if (form.rules.length > MAX_RULES) {
    errors.rules = `You can add up to ${MAX_RULES} rules.`
  }

  const ruleItems = {}
  form.rules.forEach((rule) => {
    const itemErrors = {}
    const title = rule.title.trim()

    if (!title) {
      itemErrors.title = 'Rule title is required.'
    } else if (title.length > RULE_TITLE_LIMIT) {
      itemErrors.title = `Rule title must be ${RULE_TITLE_LIMIT} characters or fewer.`
    }

    if (rule.description.length > RULE_DESCRIPTION_LIMIT) {
      itemErrors.description = `Rule details must be ${RULE_DESCRIPTION_LIMIT} characters or fewer.`
    }

    if (Object.keys(itemErrors).length > 0) {
      ruleItems[rule.id] = itemErrors
    }
  })

  if (Object.keys(ruleItems).length > 0) {
    errors.ruleItems = ruleItems
  }

  return errors
}

export default function CommunityForm({ mode = 'create', communityId, initialValues, cancelTo = '/' }) {
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const [form, setForm] = useState(() => ({
    name: '',
    description: '',
    type: 'public',
    topic: '',
    ...(initialValues || {}),
    rules: (initialValues?.rules || []).map(normalizeRule),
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

  function clearRuleErrors(currentErrors) {
    return { ...currentErrors, rules: undefined, ruleItems: undefined }
  }

  function handleAddRule() {
    if (form.rules.length >= MAX_RULES) return

    const newRule = { id: createRuleId(), title: '', description: '' }
    setForm((currentForm) => {
      if (currentForm.rules.length >= MAX_RULES) return currentForm
      return { ...currentForm, rules: [...currentForm.rules, newRule] }
    })
    setErrors(clearRuleErrors)
    setStatus('')

    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        document.getElementById(`${newRule.id}-title`)?.focus()
      })
    }
  }

  function handleRuleChange(ruleId, field, value) {
    setForm((currentForm) => ({
      ...currentForm,
      rules: currentForm.rules.map((rule) =>
        rule.id === ruleId ? { ...rule, [field]: value } : rule,
      ),
    }))
    setErrors((currentErrors) => {
      const fieldError = currentErrors.ruleItems?.[ruleId]?.[field]
      if (!fieldError && !currentErrors.rules) return currentErrors

      return {
        ...currentErrors,
        rules: undefined,
        ruleItems: fieldError
          ? {
              ...currentErrors.ruleItems,
              [ruleId]: {
                ...currentErrors.ruleItems[ruleId],
                [field]: undefined,
              },
            }
          : currentErrors.ruleItems,
      }
    })
    setStatus('')
  }

  function handleRemoveRule(ruleId) {
    setForm((currentForm) => ({
      ...currentForm,
      rules: currentForm.rules.filter((rule) => rule.id !== ruleId),
    }))
    setErrors(clearRuleErrors)
    setStatus('')
  }

  function handleMoveRule(index, offset) {
    const targetIndex = index + offset
    if (targetIndex < 0 || targetIndex >= form.rules.length) return

    setForm((currentForm) => {
      if (targetIndex < 0 || targetIndex >= currentForm.rules.length) return currentForm
      const rules = [...currentForm.rules]
      ;[rules[index], rules[targetIndex]] = [rules[targetIndex], rules[index]]
      return { ...currentForm, rules }
    })
    setErrors(clearRuleErrors)
    setStatus('')
  }

  // Send the community to the API and open its page when done
  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(form)

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setStatus('')
      return
    }

    setErrors({})

    if (isEdit) {
      await UpdateCommunity(communityId, form.name.trim(), form.description.trim())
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

              <section className="community-form__section">
                <div className="community-form__section-header">
                  <div>
                    <h2>Rules and guidelines</h2>
                    <p className="community-form__section-description">
                      Set expectations for your community. Rules appear in the community
                      sidebar, and optional details can give members more guidance.
                    </p>
                  </div>
                  <span className="community-form__section-count" aria-live="polite">
                    {form.rules.length}/{MAX_RULES}
                  </span>
                </div>

                {form.rules.length === 0 ? (
                  <div className="community-rules__empty">
                    <p>
                      No rules yet. Add a rule to let members know what is expected.
                    </p>
                    <button
                      className="community-rules__add"
                      type="button"
                      onClick={handleAddRule}
                    >
                      + Add rule
                    </button>
                  </div>
                ) : (
                  <>
                    <ol className="community-rules">
                      {form.rules.map((rule, index) => {
                        const ruleErrors = errors.ruleItems?.[rule.id] || {}
                        const titleErrorId = `${rule.id}-title-error`
                        const descriptionErrorId = `${rule.id}-description-error`

                        return (
                          <li key={rule.id} className="community-rule">
                            <div className="community-rule__header">
                              <span className="community-rule__number">Rule {index + 1}</span>
                              <div className="community-rule__actions">
                                <button
                                  className="community-rule__icon-button"
                                  type="button"
                                  aria-label={`Move rule ${index + 1} up`}
                                  disabled={index === 0}
                                  onClick={() => handleMoveRule(index, -1)}
                                >
                                  <span aria-hidden="true">↑</span>
                                </button>
                                <button
                                  className="community-rule__icon-button"
                                  type="button"
                                  aria-label={`Move rule ${index + 1} down`}
                                  disabled={index === form.rules.length - 1}
                                  onClick={() => handleMoveRule(index, 1)}
                                >
                                  <span aria-hidden="true">↓</span>
                                </button>
                                <button
                                  className="community-rule__remove"
                                  type="button"
                                  onClick={() => handleRemoveRule(rule.id)}
                                >
                                  Remove
                                </button>
                              </div>
                            </div>

                            <div className="community-rule__field">
                              <div className="community-form__label-row">
                                <label
                                  className="community-form__label"
                                  htmlFor={`${rule.id}-title`}
                                >
                                  Rule title
                                </label>
                                <span className="community-form__counter">
                                  {rule.title.length}/{RULE_TITLE_LIMIT}
                                </span>
                              </div>
                              <TextField
                                id={`${rule.id}-title`}
                                className="community-form__input"
                                type="text"
                                name={`rule-title-${rule.id}`}
                                placeholder="e.g. Be respectful and civil"
                                maxLength={RULE_TITLE_LIMIT}
                                value={rule.title}
                                onChange={(event) =>
                                  handleRuleChange(rule.id, 'title', event.target.value)
                                }
                                aria-invalid={ruleErrors.title ? 'true' : undefined}
                                aria-describedby={ruleErrors.title ? titleErrorId : undefined}
                              />
                              {ruleErrors.title && (
                                <p
                                  className="community-form__error"
                                  id={titleErrorId}
                                  role="alert"
                                >
                                  {ruleErrors.title}
                                </p>
                              )}
                            </div>

                            <div className="community-rule__field">
                              <div className="community-form__label-row">
                                <label
                                  className="community-form__label"
                                  htmlFor={`${rule.id}-description`}
                                >
                                  Rule details
                                  <span className="community-form__optional">Optional</span>
                                </label>
                                <span className="community-form__counter">
                                  {rule.description.length}/{RULE_DESCRIPTION_LIMIT}
                                </span>
                              </div>
                              <MultiRowTextField
                                id={`${rule.id}-description`}
                                className="community-form__textarea community-rule__textarea"
                                name={`rule-description-${rule.id}`}
                                rows={2}
                                maxLength={RULE_DESCRIPTION_LIMIT}
                                placeholder="Add more detail or examples for this rule"
                                value={rule.description}
                                onChange={(event) =>
                                  handleRuleChange(rule.id, 'description', event.target.value)
                                }
                                aria-invalid={ruleErrors.description ? 'true' : undefined}
                                aria-describedby={
                                  ruleErrors.description ? descriptionErrorId : undefined
                                }
                              />
                              {ruleErrors.description && (
                                <p
                                  className="community-form__error"
                                  id={descriptionErrorId}
                                  role="alert"
                                >
                                  {ruleErrors.description}
                                </p>
                              )}
                            </div>
                          </li>
                        )
                      })}
                    </ol>

                    <button
                      className="community-rules__add"
                      type="button"
                      disabled={form.rules.length >= MAX_RULES}
                      onClick={handleAddRule}
                    >
                      + Add rule
                    </button>
                  </>
                )}

                {errors.rules && (
                  <p className="community-form__error" role="alert">
                    {errors.rules}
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

                  <div className="community-preview__rules">
                    <h3>Rules and guidelines</h3>
                    {form.rules.length === 0 ? (
                      <p className="community-preview__rules-empty">
                        No rules added yet.
                      </p>
                    ) : (
                      <ol className="community-preview__rules-list">
                        {form.rules.map((rule, index) => (
                          <li key={rule.id}>
                            <span className="community-preview__rule-number" aria-hidden="true">
                              {index + 1}.
                            </span>
                            <div>
                              <strong>{rule.title.trim() || 'Untitled rule'}</strong>
                              {rule.description.trim() && (
                                <p>{rule.description.trim()}</p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </main>
  )
}
