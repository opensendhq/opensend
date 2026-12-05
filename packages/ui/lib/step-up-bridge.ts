import type { PendingStepUp } from '#ui/types/interfaces/lib'
import type { Listener } from '#ui/types/types/lib'

let pending: PendingStepUp | null = null
const listeners = new Set<Listener>()

export const stepUpIsActive = (): boolean => pending !== null

export const subscribeToStepUp = (handler: Listener): (() => void) => {
  listeners.add(handler)
  return () => {
    listeners.delete(handler)
  }
}
