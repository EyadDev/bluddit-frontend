import { useSyncExternalStore } from 'react'
import { GetCurrentUserId } from '../api/AuthAPI'

function subscribe(listener) {
  window.addEventListener('auth-changed', listener)
  window.addEventListener('storage', listener)
  const timer = window.setInterval(listener, 15000)
  return () => {
    window.removeEventListener('auth-changed', listener)
    window.removeEventListener('storage', listener)
    window.clearInterval(timer)
  }
}

export default function useAuthUserId() {
  return useSyncExternalStore(subscribe, GetCurrentUserId, () => null)
}
