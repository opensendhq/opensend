import { useCallback, useSyncExternalStore } from 'react'
import { listeners } from '#ui/lib/local-storage-value'

export function useLocalStorageValue(key: string, serverValue: string | null = null) {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      let forKey = listeners.get(key)
      if (!forKey) {
        forKey = new Set()
        listeners.set(key, forKey)
      }
      forKey.add(onStoreChange)

      const onStorage = (event: StorageEvent) => {
        if (event.key === key) onStoreChange()
      }
      window.addEventListener('storage', onStorage)

      return () => {
        forKey.delete(onStoreChange)
        window.removeEventListener('storage', onStorage)
      }
    },
    [key],
  )

  const getSnapshot = useCallback(() => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }, [key])

  return useSyncExternalStore(subscribe, getSnapshot, () => serverValue)
}
