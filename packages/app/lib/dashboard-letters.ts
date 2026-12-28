import {
  DASHBOARD_LETTER_BLANK,
  DASHBOARD_LETTER_PARTS,
  DASHBOARD_RECIPIENT_FIELDS,
  DASHBOARD_TYPED_NOTHING,
} from '@/constants/dashboard-composer'
import {
  MAIL_PICTURE_MARK,
  MAIL_PICTURE_PREFIX,
  MAIL_PICTURE_SOURCE,
  MAIL_PICTURE_TAG,
} from '@/constants/dashboard-mail-editor'
import { recipientsIn } from '@/lib/dashboard-recipients'
import type {
  DashboardComposerStart,
  DashboardLetter,
  DashboardLetterProblem,
} from '@/types/interfaces/dashboard-composer'
import type { MailWriting } from '@/types/interfaces/dashboard-mail-editor'
import type { DashboardTypedRecipients } from '@/types/types/dashboard-composer'
import type {
  DashboardApiDraft,
  DashboardApiDraftChange,
  DashboardApiThreadEmail,
  DashboardApiThreadFile,
} from '@/types/types/dashboard-api'
import { DASHBOARD_RECIPIENTS_MAX } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_ATTACHMENTS_MAX,
  DASHBOARD_ATTACHMENTS_MAX_BYTES,
} from '@repo/api/constants/dashboard-emails'
import { DASHBOARD_DRAFT_KINDS } from '@repo/api/constants/dashboard-inboxes'
import { valuesOf } from '@repo/api/constants/sets'
import { forwardedSubject, plainBodyOf, repliedSubject } from '@repo/api/mail-text'
import { answerPeople, withoutRepeats } from '@repo/api/thread-people'
import type { DashboardAnswerPeople } from '@repo/api/types/interfaces/dashboard-inboxes'
import type { DashboardDraftKind } from '@repo/api/types/types/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'
import { formatBytes } from '@repo/ui/lib/files'

export const letterOf = ({
  to,
  cc,
  bcc,
  subject,
  html,
  text,
  withFiles,
}: DashboardApiDraft): DashboardLetter => ({
  to,
  cc,
  bcc,
  subject,
  html: html ?? '',
  text: text ?? '',
  withFiles: withFiles ?? true,
})

export const letterFields = ({
  to,
  cc,
  bcc,
  subject,
  html,
  text,
  withFiles,
}: DashboardLetter): Omit<DashboardApiDraftChange, 'id'> => ({
  to,
  cc,
  bcc,
  subject,
  html: html || null,
  text: text || null,
  withFiles,
})

export const saysNothing = ({ html, text }: MailWriting): boolean => !html.trim() && !text.trim()

export const isBlankLetter = ({ to, cc, bcc, subject, html, text }: DashboardLetter): boolean =>
  to.length + cc.length + bcc.length === 0 && !subject.trim() && saysNothing({ html, text })

export const saysTheSame = (draft: DashboardApiDraft, letter: DashboardLetter): boolean =>
  (draft.html ?? '') === letter.html && (draft.text ?? '') === letter.text

const sameInOrder = (one: readonly string[], other: readonly string[]): boolean =>
  one.length === other.length && one.every((value, index) => value === other[index])

export const sameLetter = (one: DashboardLetter, other: DashboardLetter): boolean =>
  one.subject === other.subject &&
  one.html === other.html &&
  one.text === other.text &&
  one.withFiles === other.withFiles &&
  valuesOf(DASHBOARD_RECIPIENT_FIELDS).every((field) => sameInOrder(one[field], other[field]))

export const sameFiles = (one: DashboardApiDraft, other: DashboardApiDraft): boolean =>
  sameInOrder(
    one.attachments.map(({ id }) => id),
    other.attachments.map(({ id }) => id),
  )

export const joinedLetter = (
  letter: DashboardLetter,
  { to, cc }: DashboardAnswerPeople,
): DashboardLetter => {
  const here = [...letter.to, ...letter.cc, ...letter.bcc]
  const missing = (people: readonly string[]): string[] => withoutRepeats(here, people, [])[1] ?? []
  return { ...letter, to: [...letter.to, ...missing(to)], cc: [...letter.cc, ...missing(cc)] }
}

export const picturesIn = (html: string): string[] =>
  html
    .split(MAIL_PICTURE_SOURCE)
    .slice(1)
    .map((rest) => rest.slice(0, rest.indexOf('"')))

const endOfTag = (rest: string): number => {
  let at = 0
  for (;;) {
    const end = rest.indexOf('>', at)
    const quote = rest.indexOf('"', at)
    if (end < 0) return 0
    if (quote < 0 || end < quote) return end + 1
    const closing = rest.indexOf('"', quote + 1)
    if (closing < 0) return 0
    at = closing + 1
  }
}

export const withoutPictures = (html: string, contentIds: readonly string[]): string =>
  html
    .split(MAIL_PICTURE_TAG)
    .map((part, index) => {
      if (index === 0) return part
      const end = endOfTag(part)
      const taken = picturesIn(part.slice(0, end)).some((id) => contentIds.includes(id))
      return taken ? part.slice(end) : `${MAIL_PICTURE_TAG}${part}`
    })
    .join('')

export const startOfDraft = (
  draft: DashboardApiDraft,
  people: DashboardAnswerPeople | null = null,
): DashboardComposerStart => ({
  kind: draft.kind,
  emailId: draft.emailId,
  draft,
  letter: letterOf(draft),
  people,
})

export const startOfReply = (
  email: DashboardApiThreadEmail,
  subject: string,
  own: string,
  all: boolean,
): DashboardComposerStart => {
  const people = answerPeople(email, own, all)
  const [to = [], cc = []] = withoutRepeats(people.to, people.cc, [])
  return {
    kind: DASHBOARD_DRAFT_KINDS.REPLY,
    emailId: email.id,
    draft: null,
    letter: { ...DASHBOARD_LETTER_BLANK, to, cc, subject: repliedSubject(subject) },
    people: null,
  }
}

export const weightOf = (files: readonly Pick<DashboardApiThreadFile, 'size'>[]): number =>
  files.reduce((sum, { size }) => sum + (size ?? 0), 0)

export const forwardProblem = (files: readonly DashboardApiThreadFile[]): string | null => {
  const missing = files.find(({ downloadUrl }) => downloadUrl === null)
  return missing
    ? m['dashboard.composer.forwardFileGone']({ name: missing.filename })
    : filesProblem(0, weightOf(files))
}

export const goesToLine = ({ to, cc, bcc }: DashboardLetter): string => {
  const [first = '', ...rest] = new Set([...to, ...cc, ...bcc])
  return rest.length > 0
    ? m['dashboard.composer.goesToMore']({ to: first, count: rest.length })
    : m['dashboard.composer.goesTo']({ to: first })
}

export const startOfForward = (
  email: DashboardApiThreadEmail,
  subject: string,
): DashboardComposerStart => ({
  kind: DASHBOARD_DRAFT_KINDS.FORWARD,
  emailId: email.id,
  draft: null,
  letter: {
    ...DASHBOARD_LETTER_BLANK,
    subject: forwardedSubject(subject),
    withFiles: forwardProblem(email.attachments) === null,
  },
  people: null,
})

export const answersMany = (email: DashboardApiThreadEmail, own: string): boolean => {
  const { to, cc } = answerPeople(email, own, true)
  return to.length + cc.length > 1
}

export const lettersTyped = (
  letter: DashboardLetter,
  typed: DashboardTypedRecipients,
): DashboardLetter => {
  const { TO, CC, BCC } = DASHBOARD_RECIPIENT_FIELDS
  const [to = [], cc = [], bcc = []] = withoutRepeats(
    [...letter[TO], ...recipientsIn(typed[TO]).values],
    [...letter[CC], ...recipientsIn(typed[CC]).values],
    [...letter[BCC], ...recipientsIn(typed[BCC]).values],
  )
  return { ...letter, to, cc, bcc }
}

export const stillTyped = (typed: DashboardTypedRecipients): DashboardTypedRecipients => {
  const left = { ...DASHBOARD_TYPED_NOTHING }
  for (const field of valuesOf(DASHBOARD_RECIPIENT_FIELDS)) {
    const { values, rest } = recipientsIn(typed[field])
    left[field] = values.length > 0 ? rest : typed[field].trim()
  }
  return left
}

export const letterProblem = (
  { to, cc, bcc, subject, html, text }: DashboardLetter,
  typed: DashboardTypedRecipients,
  kind: DashboardDraftKind,
): DashboardLetterProblem | null => {
  const { TO, SUBJECT, TEXT } = DASHBOARD_LETTER_PARTS
  const odd = valuesOf(DASHBOARD_RECIPIENT_FIELDS).find((field) => typed[field] !== '')
  if (odd) {
    const message = m['dashboard.composer.problems.notAnAddress']({ value: typed[odd] })
    return { part: odd, message }
  }
  if (to.length === 0) return { part: TO, message: m['dashboard.composer.problems.nobody']() }
  if (to.length + cc.length + bcc.length > DASHBOARD_RECIPIENTS_MAX) {
    const message = m['dashboard.composer.problems.tooMany']({ count: DASHBOARD_RECIPIENTS_MAX })
    return { part: TO, message }
  }
  if (kind === DASHBOARD_DRAFT_KINDS.NEW && !subject.trim()) {
    return { part: SUBJECT, message: m['dashboard.composer.problems.noSubject']() }
  }
  const says = html.includes(MAIL_PICTURE_MARK) || plainBodyOf(text, html).trim() !== ''
  if (kind !== DASHBOARD_DRAFT_KINDS.FORWARD && !says) {
    return { part: TEXT, message: m['dashboard.composer.problems.noText']() }
  }
  return null
}

export const filesProblem = (count: number, bytes: number): string | null => {
  if (count > DASHBOARD_ATTACHMENTS_MAX) {
    return m['dashboard.composer.problems.manyFiles']({ count: DASHBOARD_ATTACHMENTS_MAX })
  }
  if (bytes > DASHBOARD_ATTACHMENTS_MAX_BYTES) {
    return m['dashboard.composer.problems.largeFiles']({
      size: formatBytes(DASHBOARD_ATTACHMENTS_MAX_BYTES),
    })
  }
  return null
}

export const isShownIn = (contentId: string | null, html: string): boolean =>
  contentId !== null && html.includes(`${MAIL_PICTURE_MARK}${contentId}`)

export const isOwnPicture = (contentId: string | null): boolean =>
  contentId !== null && contentId.startsWith(MAIL_PICTURE_PREFIX)
