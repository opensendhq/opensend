import { useSyncExternalStore } from 'react'
import { subscribe, getSnapshot, getServerSnapshot } from '#ui/lib/is-mac'

export const useIsMac = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
