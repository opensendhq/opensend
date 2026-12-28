import {
  DASHBOARD_COMPOSER_EXITS,
  DASHBOARD_COMPOSER_WRONG_FIELD,
  DASHBOARD_LETTER_PARTS,
  DASHBOARD_TYPED_NOTHING,
} from '@/constants/dashboard-composer'
import { DASHBOARD_GATE_UNAUTHORIZED } from '@/constants/dashboard-gate'
import {
  DASHBOARD_LETTER_HOLDS,
  DASHBOARD_LETTER_LEAVE_MS,
  DASHBOARD_LETTER_LOSSES,
} from '@/constants/dashboard-letter'
import { DASHBOARD_EMAIL_QUEUED_TITLE } from '@/constants/dashboard-mail-copy'
import { MAIL_PICTURE_PREFIX } from '@/constants/dashboard-mail-editor'
import { useDashboardComposerText } from '@/hooks/use-dashboard-composer-text'
import { useDashboardLetter } from '@/hooks/use-dashboard-letter'
import { useDashboardLetterGuard } from '@/hooks/use-dashboard-letter-guard'
import { useDashboardLetterQuestion } from '@/hooks/use-dashboard-letter-question'
import { useDashboardMayWrite } from '@/hooks/use-dashboard-may-write'
import { useDashboardShown } from '@/hooks/use-dashboard-shown'
import {
  filesProblem,
  goesToLine,
  letterProblem,
  lettersTyped,
  sameLetter,
  stillTyped,
  weightOf,
} from '@/lib/dashboard-letters'
import { within } from '@/lib/dashboard-patience'
import { newId } from '@/lib/page-ids'
import type {
  DashboardComposerProps,
  DashboardComposerState,
  DashboardLetter,
  DashboardLetterProblem,
} from '@/types/interfaces/dashboard-composer'
import type { MailEditorHandle } from '@/types/interfaces/dashboard-mail-editor'
import type { DashboardComposerExit } from '@/types/types/dashboard-composer'
import { DASHBOARD_DRAFT_KINDS } from '@repo/api/constants/dashboard-inboxes'
import { errorCode } from '@repo/client/lib/query-errors'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'

export function useDashboardComposer({
  inbox,
  start,
  answered,
  onDraft,
  onSent,
  onClose,
}: DashboardComposerProps): DashboardComposerState {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const mayWrite = useDashboardMayWrite()
  const shown = useDashboardShown()
  const form = useRef<HTMLFormElement>(null)
  const editor = useRef<MailEditorHandle>(null)
  const [previews] = useState(() => new Map<string, string>())
  const [typed, setTyped] = useState(DASHBOARD_TYPED_NOTHING)
  const [problem, setProblem] = useState<DashboardLetterProblem | null>(null)
  const [discarding, setDiscarding] = useState<string | null>(null)
  const { question, ask } = useDashboardLetterQuestion()
  const { keeper, view } = useDashboardLetter({
    inbox,
    start,
    onDraft,
    onFilesLost: (files) => {
      for (const { contentId } of files) if (contentId) editor.current?.dropPicture(contentId)
    },
  })
  const { GONE, RIVAL, SENT } = DASHBOARD_LETTER_HOLDS
  const { BLANK, DROPPED, KEPT, SENDING, STAYS } = DASHBOARD_COMPOSER_EXITS
  const { FORWARD } = DASHBOARD_DRAFT_KINDS
  const held = view.draft?.attachments
  const forwarded = answered?.attachments ?? []

  const change = (next: Partial<DashboardLetter>): void => {
    setProblem(null)
    keeper.change(next)
  }
  const text = useDashboardComposerText({ inbox, start, keeper, view, editor, change })
  const locked = view.sending || view.hold?.kind === SENT || !mayWrite
  const ready = !locked && !text.writing && !view.busy && view.hold === null

  useEffect(
    () => () => {
      for (const url of previews.values()) URL.revokeObjectURL(url)
      previews.clear()
    },
    [previews],
  )

  useEffect(() => {
    if (!problem) return
    if (problem.part === DASHBOARD_LETTER_PARTS.TEXT) editor.current?.focus()
    else form.current?.querySelector<HTMLElement>(DASHBOARD_COMPOSER_WRONG_FIELD)?.focus()
  }, [problem])

  const sourceOf = useCallback(
    (contentId: string): string | null =>
      previews.get(contentId) ??
      held?.find((file) => file.contentId === contentId)?.inlineUrl ??
      null,
    [previews, held],
  )

  const hasRoom = (files: readonly File[]): boolean => {
    const own = [...(held ?? []), ...view.coming.map(({ file }) => file), ...files]
    const along = view.kind === FORWARD && view.letter.withFiles ? forwarded : []
    const reason = filesProblem(own.length, weightOf([...own, ...along]))
    if (reason) toast.error(m['dashboard.composer.fileNotAdded'](), { description: reason })
    return reason === null
  }

  const settledTyping = (): DashboardLetter => {
    const { letter } = keeper.view()
    const next = lettersTyped(letter, typed)
    if (!sameLetter(next, letter)) keeper.change(next)
    return next
  }

  const send = async (): Promise<void> => {
    if (!ready) return
    const left = stillTyped(typed)
    const next = settledTyping()
    const reason = letterProblem(next, left, view.kind)
    setTyped(left)
    setProblem(reason)
    if (reason) return
    if (!(await keeper.send())) return
    void queryClient.invalidateQueries(api.threads.pathFilter())
    void queryClient.invalidateQueries(api.drafts.list.pathFilter())
    void queryClient.invalidateQueries(api.inboxes.pathFilter())
    void queryClient.invalidateQueries(api.emails.pathFilter())
    toast.success(DASHBOARD_EMAIL_QUEUED_TITLE(), { description: goesToLine(next) })
    if (shown.current) onSent()
  }

  const leave = async (): Promise<DashboardComposerExit> => {
    if (keeper.view().sending) return SENDING
    if (keeper.view().hold?.kind !== SENT) settledTyping()
    if (keeper.view().unsaved) {
      await within(keeper.settle(), DASHBOARD_LETTER_LEAVE_MS)
      if (keeper.view().unsaved) {
        if (!(await ask(DASHBOARD_LETTER_LOSSES.LEAVE))) return STAYS
        keeper.close()
        return DROPPED
      }
    }
    const { draft, hold } = keeper.view()
    return draft && !hold ? KEPT : BLANK
  }

  const finish = (): void => {
    keeper.close()
    if (shown.current) onClose()
  }

  const discard = async (): Promise<void> => {
    if (keeper.view().sending) return
    await within(keeper.rest(true), DASHBOARD_LETTER_LEAVE_MS)
    const { draft, hold, unsaved } = keeper.view()
    if (draft && hold?.kind !== SENT && hold?.kind !== GONE) {
      setDiscarding(draft.id)
      return
    }
    if (unsaved && !(await ask(DASHBOARD_LETTER_LOSSES.DISCARD))) {
      void keeper.rest(false)
      return
    }
    finish()
  }

  const takeTheirs = async (): Promise<void> => {
    const { hold, unsaved } = keeper.view()
    if (unsaved && !(await ask(DASHBOARD_LETTER_LOSSES.REPLACE))) return
    keeper.takeTheirs()
    if (hold?.kind === RIVAL) editor.current?.focus()
  }

  useDashboardLetterGuard(keeper, view.unsaved, leave)

  return {
    ...view,
    ...text,
    question,
    discarding,
    mayWrite,
    signedOut: errorCode(view.failure) === DASHBOARD_GATE_UNAUTHORIZED,
    locked,
    ready,
    problem,
    typed,
    form,
    editor,
    sourceOf,
    change,
    recipients: (field, values, text) => {
      setProblem(null)
      setTyped((current) => ({ ...current, [field]: text }))
      const now = keeper.view().letter[field]
      if (values.length !== now.length || values.some((value) => !now.includes(value))) {
        keeper.change({ [field]: values })
      }
    },
    addFiles: (files) => {
      if (files.length === 0 || !hasRoom(files)) return
      setProblem(null)
      keeper.attach(files.map((file) => ({ file, contentId: null })))
      editor.current?.refocus()
    },
    addPicture: (file) => {
      if (!hasRoom([file])) return null
      const contentId = `${MAIL_PICTURE_PREFIX}${newId()}`
      previews.set(contentId, URL.createObjectURL(file))
      keeper.attach([{ file, contentId }])
      return contentId
    },
    removeFile: (file) => {
      if (file.contentId) editor.current?.dropPicture(file.contentId)
      void keeper.detach([file.id])
    },
    dropFile: (key) => void keeper.drop(key),
    send: () => void send(),
    leave,
    resume: (people) => {
      if (people) keeper.join(people)
      form.current?.scrollIntoView({ block: 'nearest' })
      editor.current?.focus()
    },
    discard: () => void discard(),
    keepDraft: () => {
      setDiscarding(null)
      void keeper.rest(false)
    },
    finish,
    keepMine: () => void keeper.keepMine(),
    takeTheirs: () => void takeTheirs(),
    close: keeper.close,
    retry: () => void keeper.settle(),
  }
}
