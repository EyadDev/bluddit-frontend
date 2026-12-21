const requests = new Map()

export function cachedRequest(key, load) {
  const cached = requests.get(key)
  if (cached && (cached.pending || Date.now() < cached.expires)) return cached.promise

  const entry = { pending: true, expires: 0 }
  entry.promise = Promise.resolve().then(load).then((value) => {
    entry.pending = false
    entry.expires = Date.now() + 5000
    if (value == null && requests.get(key) === entry) requests.delete(key)
    return value
  }, (error) => {
    if (requests.get(key) === entry) requests.delete(key)
    throw error
  })
  requests.set(key, entry)
  return entry.promise
}

export function invalidateRequest(key) {
  requests.delete(key)
}
