export function parseCommunityRule(value) {
  const [title = '', ...description] = String(value ?? '').split('\n')
  return { title, description: description.join('\n') }
}

export function formatCommunityRule(rule) {
  const title = rule.title.trim()
  const description = rule.description.trim()
  return description ? `${title}\n${description}` : title
}
