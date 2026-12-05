import { stepUpIsActive, subscribeToStepUp } from '#ui/lib/step-up-bridge'
import { useSyncExternalStore } from 'react'

export function useStepUpActive(): boolean {
  return useSyncExternalStore(
    (notify) => subscribeToStepUp(notify),
    stepUpIsActive,
    () => false,
  )
}
