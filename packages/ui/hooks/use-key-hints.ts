import { keyHintsStoredOff, storeKeyHints } from '#ui/lib/key-hints'
import { subscribePreferences } from '#ui/lib/stored-preference'
import { useSyncExternalStore } from 'react'

const shownNow = () => !keyHintsStoredOff()

const shownOnServer = () => true

export function useKeyHints() {
  const shown = useSyncExternalStore(subscribePreferences, shownNow, shownOnServer)

  return { shown, setShown: storeKeyHints }
}
