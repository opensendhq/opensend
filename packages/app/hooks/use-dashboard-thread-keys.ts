import { DASHBOARD_GO_KEY } from '@/constants/dashboard-commands'
import type { DashboardThreadKeys } from '@/types/types/dashboard-threads'
import { useKeySequence } from '@repo/ui/hooks/use-key-sequence'
import { useLatestCallback } from '@repo/ui/hooks/use-latest-callback'
import { overlayIsOpen } from '@repo/ui/lib/action-button'
import { isTypingTarget } from '@repo/ui/lib/shortcuts'
import { useEffect } from 'react'

export function useDashboardThreadKeys(keys: DashboardThreadKeys, paused = false): void {
  const going = useKeySequence(DASHBOARD_GO_KEY, () => false)
  const press = useLatestCallback((event: KeyboardEvent) => {
    if (paused || event.defaultPrevented || event.repeat || event.isComposing) return
    if (event.metaKey || event.ctrlKey || event.altKey) return
    if (going() || isTypingTarget(event.target) || overlayIsOpen()) return
    const run = keys[event.key.toLowerCase()]
    if (!run || run() === false) return
    event.preventDefault()
  })

  useEffect(() => {
    document.addEventListener('keydown', press, true)
    return () => document.removeEventListener('keydown', press, true)
  }, [press])
}
