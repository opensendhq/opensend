import {
  DASHBOARD_EDITOR_NO_REACH,
  DASHBOARD_EDITOR_SAVE_MS,
  DASHBOARD_EDITOR_UNDO_GAP_MS,
  DASHBOARD_EDITOR_UNDO_MAX,
} from '@/constants/dashboard-automation-editor'
import { DASHBOARD_EDITOR_SAVE_FAILED_TITLE } from '@/constants/dashboard-automation-editor-copy'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardEditorDraft,
  DashboardEditorDraftState,
  DashboardEditorHistory,
  DashboardEditorReach,
} from '@/types/interfaces/dashboard-automation-editor'
import type {
  DashboardApiAutomation,
  DashboardApiAutomationStep,
  DashboardApiAutomationTrigger,
} from '@/types/types/dashboard-api'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { SAVE_INDICATOR_STATES } from '@repo/ui/constants/save-indicator'
import { useLatestCallback } from '@repo/ui/hooks/use-latest-callback'
import type { SaveIndicatorState } from '@repo/ui/types/types/save-indicator'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

const draftText = (draft: DashboardEditorDraft): string =>
  JSON.stringify([draft.trigger, draft.steps])

export function useDashboardAutomationDraft(
  id: string,
  automation: DashboardApiAutomation | undefined,
): DashboardEditorDraftState {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const update = useMutation(api.automations.update.mutationOptions())
  const [draft, setDraft] = useState<DashboardEditorDraft | null>(null)
  const [save, setSave] = useState<SaveIndicatorState>(SAVE_INDICATOR_STATES.SAVED)
  const latest = useRef<DashboardEditorDraft | null>(null)
  const sent = useRef<string | null>(null)
  const seen = useRef<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const running = useRef<Promise<void> | null>(null)
  const failing = useRef(false)
  const past = useRef<DashboardEditorDraft[]>([])
  const future = useRef<DashboardEditorDraft[]>([])
  const stamped = useRef(0)
  const [reach, setReach] = useState<DashboardEditorReach>(DASHBOARD_EDITOR_NO_REACH)

  useEffect(() => {
    if (!automation) return
    const server: DashboardEditorDraft = { trigger: automation.trigger, steps: automation.steps }
    const text = draftText(server)
    if (text === seen.current) return
    seen.current = text
    const local = latest.current
    if (local !== null && draftText(local) !== sent.current) return
    sent.current = text
    latest.current = server
    setDraft(server)
  }, [automation])

  const push = async (): Promise<void> => {
    window.clearTimeout(timer.current)
    if (running.current) {
      await running.current
      return push()
    }
    const local = latest.current
    if (!local) return
    const text = draftText(local)
    if (text === sent.current) {
      setSave(SAVE_INDICATOR_STATES.SAVED)
      return
    }
    setSave(SAVE_INDICATOR_STATES.SAVING)
    const request = update
      .mutateAsync({ id, trigger: local.trigger, steps: local.steps })
      .then((answer) => {
        sent.current = text
        seen.current = draftText({ trigger: answer.trigger, steps: answer.steps })
        failing.current = false
        void queryClient.cancelQueries(api.automations.get.queryFilter({ id }))
        queryClient.setQueryData(api.automations.get.queryKey({ id }), answer)
        const current = latest.current
        setSave(
          current !== null && draftText(current) === text
            ? SAVE_INDICATOR_STATES.SAVED
            : SAVE_INDICATOR_STATES.UNSAVED,
        )
      })
      .catch((error: unknown) => {
        setSave(SAVE_INDICATOR_STATES.FAILED)
        if (!failing.current) dashboardFailed(DASHBOARD_EDITOR_SAVE_FAILED_TITLE())(error)
        failing.current = true
      })
      .finally(() => {
        running.current = null
      })
    running.current = request
    await request
  }

  const place = (next: DashboardEditorDraft) => {
    latest.current = next
    setDraft(next)
    setSave(SAVE_INDICATOR_STATES.UNSAVED)
    setReach({ undo: past.current.length > 0, redo: future.current.length > 0 })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => void push(), DASHBOARD_EDITOR_SAVE_MS)
  }

  const change = (next: DashboardEditorDraft) => {
    const current = latest.current
    const now = Date.now()
    if (current && now - stamped.current > DASHBOARD_EDITOR_UNDO_GAP_MS) {
      past.current = [...past.current, current].slice(-DASHBOARD_EDITOR_UNDO_MAX)
    }
    stamped.current = now
    future.current = []
    place(next)
  }

  const step = (from: DashboardEditorHistory, onto: DashboardEditorHistory) => {
    const current = latest.current
    const target = from.current.at(-1)
    if (!current || !target) return
    from.current = from.current.slice(0, -1)
    onto.current = [...onto.current, current]
    stamped.current = 0
    place(target)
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
    save,
    read: () => latest.current,
    setTrigger: (trigger: DashboardApiAutomationTrigger) => {
      const current = latest.current
      if (current) change({ ...current, trigger })
    },
    setSteps: (steps: DashboardApiAutomationStep[]) => {
      const current = latest.current
      if (current) change({ ...current, steps })
    },
    flush: async () => {
      await push()
      const current = latest.current
      return current !== null && draftText(current) === sent.current
    },
    canUndo: reach.undo,
    canRedo: reach.redo,
    undo: () => step(past, future),
    redo: () => step(future, past),
  }
}
