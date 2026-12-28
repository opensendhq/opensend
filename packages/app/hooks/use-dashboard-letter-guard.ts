import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_COMPOSER_EXITS } from '@/constants/dashboard-composer'
import { holdText } from '@/lib/dashboard-held-text'
import type { DashboardLetterKeeper } from '@/types/interfaces/dashboard-letter'
import type { DashboardComposerExit } from '@/types/types/dashboard-composer'
import { useLatestCallback } from '@repo/ui/hooks/use-latest-callback'
import { useCallback, useEffect } from 'react'
import { useBeforeUnload, useBlocker } from 'react-router'
import type { BlockerFunction } from 'react-router'

export function useDashboardLetterGuard(
  keeper: DashboardLetterKeeper,
  unsaved: boolean,
  leave: () => Promise<DashboardComposerExit>,
): void {
  const left = useLatestCallback(leave)
  const blocker = useBlocker(
    useCallback<BlockerFunction>(
      ({ currentLocation, nextLocation, historyAction }) => {
        const { draft, unsaved } = keeper.view()
        const follows =
          historyAction === 'REPLACE' &&
          nextLocation.pathname === dashboardPath(DASHBOARD_SCREENS.DRAFT, draft?.id ?? '')
        return unsaved && !follows && currentLocation.pathname !== nextLocation.pathname
      },
      [keeper],
    ),
  )

  useEffect(() => {
    if (blocker.state !== 'blocked') return
    let current = true
    void left().then((exit) => {
      if (!current) return
      if (exit === DASHBOARD_COMPOSER_EXITS.STAYS) blocker.reset()
      else blocker.proceed()
    })
    return () => {
      current = false
    }
  }, [blocker, left])

  useBeforeUnload(
    useCallback(
      (event) => {
        if (keeper.view().unsaved) event.preventDefault()
      },
      [keeper],
    ),
  )

  useEffect(() => {
    const save = () => void keeper.save()
    document.addEventListener('visibilitychange', save)
    window.addEventListener('online', save)
    return () => {
      document.removeEventListener('visibilitychange', save)
      window.removeEventListener('online', save)
    }
  }, [keeper])

  useEffect(() => (unsaved ? holdText() : undefined), [unsaved])
}
