import { DASHBOARD_EDITOR_SAVE_MS } from '@/constants/dashboard-automation-editor'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardAutosaveOptions,
  DashboardAutosaveState,
} from '@/types/interfaces/dashboard-studio'
import { SAVE_INDICATOR_STATES } from '@repo/ui/constants/save-indicator'
import { useLatestCallback } from '@repo/ui/hooks/use-latest-callback'
import type { SaveIndicatorState } from '@repo/ui/types/types/save-indicator'
import { useEffect, useRef, useState } from 'react'

export function useDashboardAutosave<T>({
  saved,
  save,
  failedTitle,
}: DashboardAutosaveOptions<T>): DashboardAutosaveState<T> {
  const [draft, setDraft] = useState<T | null>(null)
  const [state, setState] = useState<SaveIndicatorState>(SAVE_INDICATOR_STATES.SAVED)
  const latest = useRef<T | null>(null)
  const sent = useRef<string | null>(null)
  const seen = useRef<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const running = useRef<Promise<void> | null>(null)
  const failing = useRef(false)
  const incoming = saved === undefined ? null : JSON.stringify(saved)
  const send = useLatestCallback(save)
  const report = useLatestCallback((error: unknown) => dashboardFailed(failedTitle)(error))

  useEffect(() => {
    if (incoming === null || incoming === seen.current) return
    seen.current = incoming
    const local = latest.current
    if (local !== null && JSON.stringify(local) !== sent.current) return
    const server = JSON.parse(incoming) as T
    sent.current = incoming
    latest.current = server
    setDraft(server)
  }, [incoming])

  const push = async (): Promise<void> => {
    window.clearTimeout(timer.current)
    if (running.current) {
      await running.current
      return push()
    }
    const local = latest.current
    if (local === null) return
    const text = JSON.stringify(local)
    if (text === sent.current) {
      setState(SAVE_INDICATOR_STATES.SAVED)
      return
    }
    setState(SAVE_INDICATOR_STATES.SAVING)
    const request = send(local)
      .then((answer) => {
        sent.current = text
        seen.current = JSON.stringify(answer)
        failing.current = false
        const current = latest.current
        setState(
          current !== null && JSON.stringify(current) === text
            ? SAVE_INDICATOR_STATES.SAVED
            : SAVE_INDICATOR_STATES.UNSAVED,
        )
      })
      .catch((error: unknown) => {
        setState(SAVE_INDICATOR_STATES.FAILED)
        if (!failing.current) report(error)
        failing.current = true
      })
      .finally(() => {
        running.current = null
      })
    running.current = request
    await request
  }

  const leave = useLatestCallback(push)

  useEffect(
    () => () => {
      void leave()
    },
    [leave],
  )

  return {
    draft,
    state,
    read: () => latest.current,
    change: (next: T) => {
      latest.current = next
      setDraft(next)
      setState(SAVE_INDICATOR_STATES.UNSAVED)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => void push(), DASHBOARD_EDITOR_SAVE_MS)
    },
    flush: async () => {
      await push()
      const current = latest.current
      return current !== null && JSON.stringify(current) === sent.current
    },
  }
}
