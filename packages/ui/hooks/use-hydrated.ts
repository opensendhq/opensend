import { getServerSnapshot, getSnapshot, subscribe } from '#ui/lib/hydrated'
import { useSyncExternalStore } from 'react'

export const useHydrated = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
