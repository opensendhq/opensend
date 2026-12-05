import { readUiPref, subscribeUiPrefs } from '#ui/lib/ui-prefs'
import { useSyncExternalStore } from 'react'

export function useUiPref(key: string) {
  return useSyncExternalStore(
    subscribeUiPrefs,
    () => readUiPref(key),
    () => undefined,
  )
}
