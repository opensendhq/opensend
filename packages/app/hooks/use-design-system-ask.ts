import {
  DESIGN_SYSTEM_ASK_DELAY_MS,
  DESIGN_SYSTEM_ASK_HISTORY,
  DESIGN_SYSTEM_ASK_REPLIES,
  DESIGN_SYSTEM_ASK_RECENT_CAPTION,
} from '@/constants/design-system-ask'
import { askFileNotesOf } from '@/lib/dashboard-ask'
import { designSystemAskReplyFor, designSystemAskReplyOf } from '@/lib/design-system-ask'
import type {
  DashboardAskAttached,
  DesignSystemAskChat,
  DesignSystemAskEntry,
  DesignSystemAskSession,
} from '@/types/interfaces/design-system-ask'
import type { DesignSystemAskReply } from '@/types/types/design-system-ask'
import { ASK_ROLES } from '@repo/ui/constants/ask'
import type { AskSuggestionData } from '@repo/ui/types/interfaces/ask'
import { useEffect, useRef, useState } from 'react'

export function useDesignSystemAsk(samples: boolean = true): DesignSystemAskSession {
  const [entries, setEntries] = useState<DesignSystemAskEntry[]>([])
  const [history, setHistory] = useState<DesignSystemAskChat[]>(
    samples ? DESIGN_SYSTEM_ASK_HISTORY : [],
  )
  const [busy, setBusy] = useState(false)
  const turns = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  const settle = () => {
    if (timer.current) clearTimeout(timer.current)
    setBusy(false)
  }

  const shelved = (): DesignSystemAskChat[] => {
    const first = entries.find((entry) => entry.role === ASK_ROLES.USER)
    if (!first?.text) return []
    turns.current += 1
    return [
      {
        id: `chat-${turns.current}`,
        title: first.text,
        caption: DESIGN_SYSTEM_ASK_RECENT_CAPTION,
        entries: entries.map((entry) => ({ ...entry, pending: false })),
      },
    ]
  }

  const respond = (
    text: string,
    reply: DesignSystemAskReply,
    files: DashboardAskAttached[] = [],
  ) => {
    turns.current += 1
    const answer = `answer-${turns.current}`
    setEntries((current) => [
      ...current,
      { id: `prompt-${turns.current}`, role: ASK_ROLES.USER, text, files: askFileNotesOf(files) },
      { id: answer, role: ASK_ROLES.ASSISTANT, reply, pending: true },
    ])
    setBusy(true)
    timer.current = setTimeout(() => {
      setEntries((current) =>
        current.map((entry) => (entry.id === answer ? { ...entry, pending: false } : entry)),
      )
      setBusy(false)
    }, DESIGN_SYSTEM_ASK_DELAY_MS)
  }

  return {
    entries,
    busy,
    history,
    ask: (prompt: string, _page?: string, files?: DashboardAskAttached[]) =>
      respond(
        prompt,
        samples ? designSystemAskReplyFor(prompt) : DESIGN_SYSTEM_ASK_REPLIES.FALLBACK,
        files,
      ),
    pick: (suggestion: AskSuggestionData, _page?: string, files?: DashboardAskAttached[]) =>
      respond(suggestion.label, designSystemAskReplyOf(suggestion.id), files),
    confirm: () => undefined,
    dismiss: () => undefined,
    reset: () => {
      settle()
      setHistory((current) => [...shelved(), ...current])
      setEntries([])
    },
    open: (id: string) => {
      const chat = history.find((candidate) => candidate.id === id)
      if (!chat) return
      settle()
      setHistory((current) => [...shelved(), ...current.filter((item) => item.id !== id)])
      setEntries(chat.entries)
    },
  }
}
