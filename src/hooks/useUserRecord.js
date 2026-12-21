import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { GetUserData } from '../api/UserAPI'
import { getStoredUser, subscribeUsers } from '../api/userStore'

export default function useUserRecord(id) {
  const snapshot = useCallback(() => getStoredUser(id), [id])
  const user = useSyncExternalStore(subscribeUsers, snapshot, snapshot)
  useEffect(() => {
    if (id) GetUserData(id)
  }, [id])
  return user
}
