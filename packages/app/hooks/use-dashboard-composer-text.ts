import { dashboardFailed } from '@/lib/dashboard-toasts'
import { htmlFits, htmlOfText } from '@/lib/mail-writing'
import type {
  DashboardComposerText,
  DashboardComposerTextOptions,
} from '@/types/interfaces/dashboard-composer'
import { DASHBOARD_WRITING_TEXT_MAX } from '@repo/api/constants/dashboard-inbox-agent'
import { DASHBOARD_DRAFT_KINDS } from '@repo/api/constants/dashboard-inboxes'
import { plainBodyOf } from '@repo/api/mail-text'
import { useDashboardClient } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { useMemo, useRef, useState } from 'react'

export function useDashboardComposerText({
  inbox,
  start,
  keeper,
  view,
  editor,
  change,
}: DashboardComposerTextOptions): DashboardComposerText {
  const client = useDashboardClient()
  const [own] = useState(() => new Set<string>())
  const [writing, setWriting] = useState(false)
  const asked = useRef<AbortController | null>(null)
  const { html } = view.letter
  const fits = useMemo(() => own.has(html) || htmlFits(html), [own, html])

  const said = (): string => {
    const { text, html: written } = keeper.view().letter
    return plainBodyOf(text, written)
  }

  return {
    fits,
    writing,
    written: (next) => {
      own.clear()
      own.add(next.html)
      change(next)
    },
    write: async (prompt) => {
      const mine = new AbortController()
      asked.current = mine
      setWriting(true)
      try {
        const made = await client.drafts.write.mutate(
          {
            ...(start.emailId && keeper.view().kind !== DASHBOARD_DRAFT_KINDS.NEW
              ? { email: start.emailId }
              : { inbox: inbox.id }),
            prompt,
            text: said().slice(0, DASHBOARD_WRITING_TEXT_MAX) || undefined,
          },
          { signal: mine.signal },
        )
        if (mine.signal.aborted) return false
        editor.current?.replace(htmlOfText(made.text))
        const { kind, letter } = keeper.view()
        if (kind === DASHBOARD_DRAFT_KINDS.NEW && !letter.subject.trim() && made.subject) {
          change({ subject: made.subject })
        }
        return true
      } catch (error) {
        if (!mine.signal.aborted) dashboardFailed(m['dashboard.composer.notWritten']())(error)
        return false
      } finally {
        if (asked.current === mine) setWriting(false)
      }
    },
    stopWriting: () => asked.current?.abort(),
    rewrite: () => {
      const text = said()
      change({ html: htmlOfText(text), text })
    },
  }
}
