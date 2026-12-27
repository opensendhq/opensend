import {
  DASHBOARD_ASK_CHANGE_STATES,
  DASHBOARD_ASK_NOT_FORGOTTEN,
  DASHBOARD_ASK_NOT_KEPT,
  DASHBOARD_ASK_NOT_OPENED,
} from '@/constants/dashboard-ask'
import {
  askAnswerOf,
  askFileNotesOf,
  askHistoryOf,
  askIsOff,
  askKeepable,
  askKeptEntries,
  askMessagesOf,
} from '@/lib/dashboard-ask'
import { dashboardFailed, dashboardFailureText } from '@/lib/dashboard-toasts'
import type {
  DashboardAskAttached,
  DashboardAskChange,
  DesignSystemAskEntry,
  DesignSystemAskSession,
} from '@/types/interfaces/design-system-ask'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { ASK_ROLES } from '@repo/ui/constants/ask'
import { useRetained } from '@repo/ui/hooks/use-retained'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

export function useDashboardAsk(shown: boolean): DesignSystemAskSession {
  const api = useDashboard()
  const client = useQueryClient()
  const send = useMutation(api.ask.send.mutationOptions())
  const opened = useRetained(shown || null) !== null
  const workspaceId = useDashboardWorkspace().data?.id
  const chats = useQuery(api.ask.chats.queryOptions({}, { enabled: opened }))
  const save = useMutation(api.ask.save.mutationOptions())
  const forget = useMutation(
    api.ask.forget.mutationOptions({
      onSuccess: () => void client.invalidateQueries(api.ask.chats.pathFilter()),
      onError: dashboardFailed(DASHBOARD_ASK_NOT_FORGOTTEN()),
    }),
  )
  const [entries, setEntries] = useState<DesignSystemAskEntry[]>([])
  const [busy, setBusy] = useState(false)
  const turns = useRef(0)
  const chat = useRef(0)
  const kept = useRef<string | null>(null)
  const dirty = useRef(false)
  const [belongs, setBelongs] = useState(workspaceId)

  if (belongs !== workspaceId) {
    setBelongs(workspaceId)
    setEntries([])
    setBusy(false)
  }

  const letGo = () => {
    chat.current += 1
    kept.current = null
    dirty.current = false
  }

  useEffect(() => letGo, [workspaceId])

  useEffect(() => {
    if (busy || !dirty.current || !askKeepable(entries)) return
    dirty.current = false
    const asked = chat.current
    void save
      .mutateAsync({ id: kept.current ?? undefined, entries: askKeptEntries(entries) })
      .then((made) => {
        if (chat.current === asked) kept.current = made.id
        void client.invalidateQueries(api.ask.chats.pathFilter())
      })
      .catch(dashboardFailed(DASHBOARD_ASK_NOT_KEPT()))
  }, [api, busy, client, entries, save])

  const patch = (id: string, change: Partial<DesignSystemAskEntry>) =>
    setEntries((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, ...change } : entry)),
    )

  const patchChange = (id: string, change: Partial<DashboardAskChange>) =>
    setEntries((current) =>
      current.map((entry) =>
        entry.id === id && entry.change ? { ...entry, change: { ...entry.change, ...change } } : entry,
      ),
    )

  const leave = () => {
    letGo()
    setBusy(false)
  }

  const ask = (prompt: string, page?: string, files: DashboardAskAttached[] = []) => {
    if (busy) return
    turns.current += 1
    const answer = `answer-${turns.current}`
    const asked = chat.current
    const messages = askMessagesOf(entries, prompt, files)
    dirty.current = true
    setEntries((current) => [
      ...current,
      {
        id: `prompt-${turns.current}`,
        role: ASK_ROLES.USER,
        text: prompt,
        files: askFileNotesOf(files),
      },
      { id: answer, role: ASK_ROLES.ASSISTANT, pending: true },
    ])
    setBusy(true)
    void send
      .mutateAsync({ messages, page })
      .then((reply) => {
        if (chat.current !== asked) return
        patch(answer, { pending: false, ...askAnswerOf(reply) })
      })
      .catch((error: unknown) => {
        if (chat.current !== asked) return
        patch(
          answer,
          askIsOff(error)
            ? { pending: false, off: true }
            : { pending: false, fault: dashboardFailureText(error) },
        )
      })
      .finally(() => {
        if (chat.current === asked) setBusy(false)
      })
  }

  const confirm = (id: string) => {
    const change = entries.find((entry) => entry.id === id)?.change
    if (!change || busy) return
    if (
      change.state !== DASHBOARD_ASK_CHANGE_STATES.WAITING &&
      change.state !== DASHBOARD_ASK_CHANGE_STATES.FAILED
    ) {
      return
    }
    const asked = chat.current
    dirty.current = true
    patchChange(id, { state: DASHBOARD_ASK_CHANGE_STATES.BUSY, fault: undefined })
    setBusy(true)
    void send
      .mutateAsync({
        messages: [],
        run: change.batch
          ? { call: change.call, batch: change.batch }
          : { call: change.call, input: change.input },
      })
      .then((reply) => {
        void client.invalidateQueries()
        if (chat.current !== asked) return
        patchChange(id, { state: DASHBOARD_ASK_CHANGE_STATES.DONE, result: reply.result })
      })
      .catch((error: unknown) => {
        if (chat.current !== asked) return
        patchChange(id, {
          state: DASHBOARD_ASK_CHANGE_STATES.FAILED,
          fault: dashboardFailureText(error),
        })
      })
      .finally(() => {
        if (chat.current === asked) setBusy(false)
      })
  }

  return {
    entries,
    busy,
    history: askHistoryOf(chats.data?.data),
    ask,
    pick: (suggestion, page, files) => ask(suggestion.label, page, files),
    confirm,
    dismiss: (id: string) => {
      dirty.current = true
      patchChange(id, { state: DASHBOARD_ASK_CHANGE_STATES.DISMISSED })
    },
    reset: () => {
      leave()
      setEntries([])
    },
    forget: (id: string) => {
      if (kept.current === id) {
        leave()
        setEntries([])
      }
      forget.mutate({ id })
    },
    open: (id: string) => {
      leave()
      const asked = chat.current
      void client
        .query(api.ask.chat.queryOptions({ id }))
        .then((opened) => {
          if (chat.current !== asked) return
          kept.current = opened.id
          turns.current += opened.entries.length
          setEntries(opened.entries)
        })
        .catch(dashboardFailed(DASHBOARD_ASK_NOT_OPENED()))
    },
  }
}
