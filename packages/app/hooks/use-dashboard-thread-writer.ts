import { DASHBOARD_COMPOSER_EXITS } from '@/constants/dashboard-composer'
import { startOfDraft, startOfForward, startOfReply } from '@/lib/dashboard-letters'
import type {
  DashboardComposerHandle,
  DashboardComposerStart,
} from '@/types/interfaces/dashboard-composer'
import type {
  DashboardThreadWriter,
  DashboardThreadWriting,
} from '@/types/interfaces/dashboard-thread'
import type { DashboardApiThread } from '@/types/types/dashboard-api'
import { DASHBOARD_DRAFT_KINDS } from '@repo/api/constants/dashboard-inboxes'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'

export function useDashboardThreadWriter(
  thread: DashboardApiThread,
  address: string | undefined,
  asked: string | null,
): DashboardThreadWriter {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const composer = useRef<DashboardComposerHandle>(null)
  const [writing, setWriting] = useState<DashboardThreadWriting | null>(() => {
    const draft = thread.openDrafts.find(({ id }) => id === asked)
    return draft ? { start: startOfDraft(draft), draftId: draft.id, turn: 0 } : null
  })

  const begin = async (start: DashboardComposerStart): Promise<void> => {
    const left = await composer.current?.leave()
    if (left === DASHBOARD_COMPOSER_EXITS.STAYS) return
    if (left === DASHBOARD_COMPOSER_EXITS.KEPT) {
      void queryClient.invalidateQueries(api.threads.get.pathFilter())
    }
    setWriting((current) => ({
      start,
      draftId: start.draft?.id ?? null,
      turn: (current?.turn ?? 0) + 1,
    }))
  }

  return {
    composer,
    writing,
    open: (start) => void begin(start),
    reply: (email, all) => {
      if (address === undefined) return
      const answers = ({ kind, emailId }: Pick<DashboardComposerStart, 'kind' | 'emailId'>) =>
        kind === DASHBOARD_DRAFT_KINDS.REPLY && emailId === email.id
      const next = startOfReply(email, thread.subject, address, all)
      const people = all ? { to: next.letter.to, cc: next.letter.cc } : null
      if (writing && answers(writing.start)) {
        composer.current?.resume(people)
        return
      }
      const waiting = thread.openDrafts.find(answers)
      void begin(waiting ? startOfDraft(waiting, people) : next)
    },
    forward: (email) => {
      if (address !== undefined) void begin(startOfForward(email, thread.subject))
    },
    drafted: (draftId) => setWriting((current) => (current ? { ...current, draftId } : current)),
    done: () => setWriting(null),
  }
}
