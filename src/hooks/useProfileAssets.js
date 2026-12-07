import { useSyncExternalStore } from 'react'

const STORAGE_KEYS = {
  avatar: 'bluddit:profile-avatar',
  banner: 'bluddit:profile-banner',
}

const listeners = new Set()

function readStoredAssets() {
  if (typeof window === 'undefined') {
    return { avatar: '', banner: '' }
  }

  try {
    return {
      avatar: window.localStorage.getItem(STORAGE_KEYS.avatar) || '',
      banner: window.localStorage.getItem(STORAGE_KEYS.banner) || '',
    }
  } catch {
    return { avatar: '', banner: '' }
  }
}

let assets = readStoredAssets()

function subscribe(listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return assets
}

export function setProfileAsset(kind, value) {
  if (!(kind in STORAGE_KEYS) || assets[kind] === value) return

  assets = { ...assets, [kind]: value }

  try {
    if (value) {
      window.localStorage.setItem(STORAGE_KEYS[kind], value)
    } else {
      window.localStorage.removeItem(STORAGE_KEYS[kind])
    }
  } catch {
    // Keep the in-memory preview working when storage is full or disabled.
  }

  listeners.forEach((listener) => listener())
}

export default function useProfileAssets() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}