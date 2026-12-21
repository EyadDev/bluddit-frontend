const users = new Map()
const revisions = new Map()
const listeners = new Set()

export function subscribeUsers(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getStoredUser(id) {
  return id ? users.get(String(id)) ?? null : null
}

export function getUserRevision(id) {
  return revisions.get(String(id)) ?? 0
}

export function storeUser(id, user) {
  if (!id || !user) return
  const key = String(id)
  users.set(key, { ...users.get(key), ...user, id: key })
  revisions.set(key, getUserRevision(key) + 1)
  listeners.forEach((listener) => listener())
}
