import { storeAnimations, storedAnimationsOff } from '#ui/lib/motion-gate'
import { subscribePreferences } from '#ui/lib/stored-preference'
import { getSnapshot, subscribe } from '#ui/lib/system-reduced-motion'
import { useSyncExternalStore } from 'react'

const onNow = () => !storedAnimationsOff()

const onOnServer = () => true

const stillOnServer = () => false

export function useStoredAnimations() {
  const on = useSyncExternalStore(subscribePreferences, onNow, onOnServer)
  const systemStill = useSyncExternalStore(subscribe, getSnapshot, stillOnServer)

  return { on, systemStill, setOn: storeAnimations }
}
