import { prefersStillMotion } from '#ui/lib/motion-preference'
import { useSyncExternalStore } from 'react'
import { subscribe } from '#ui/lib/still-motion'

export function useStillMotion() {
  return useSyncExternalStore(subscribe, prefersStillMotion, () => false)
}
