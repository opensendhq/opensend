import { holdsText, subscribeHeldText } from '@/lib/dashboard-held-text'
import { useSyncExternalStore } from 'react'

export function useDashboardHeldText(): boolean {
  return useSyncExternalStore(subscribeHeldText, holdsText, holdsText)
}
