import { DASHBOARD_ASK_SPACES } from '#api/constants/dashboard-ask'
import { DASHBOARD_LINE_BREAKS, DASHBOARD_SLOT } from '#api/constants/dashboard-emails'
import { DASHBOARD_INBOUND_BODY_CAUSES } from '#api/constants/dashboard-inbound'
import { DASHBOARD_ACTOR_KINDS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_SECRET_LETTER_TEXT_MAX,
  DASHBOARD_SECRET_LETTERS,
} from '#api/constants/dashboard-system-mail'
import { DASHBOARD_SYSTEM_SECRET_MASK } from '#api/constants/dashboard-system-mail-log'
import { bareAddressOf } from '#api/lib/dashboard/mail-address'
import type {
  DashboardContext,
  DashboardInboundRow,
  DashboardPorts,
} from '#api/types/interfaces/dashboard'
import type { DashboardSecretLetter } from '#api/types/interfaces/dashboard-inbound'
import type { DashboardSystemLetter } from '#api/types/interfaces/dashboard-system-mail'

const plainOf = (text: string): string =>
  text.replace(DASHBOARD_ASK_SPACES, ' ').trim().toLowerCase()

const wordsOf = (letter: DashboardSystemLetter): string[] =>
  letter.subject
    .replace(DASHBOARD_SLOT, '\n')
    .split(DASHBOARD_LINE_BREAKS)
    .map(plainOf)
    .filter(Boolean)

export const secretLetterOf = (subject: string): DashboardSystemLetter | null => {
  const read = plainOf(subject)
  return (
    DASHBOARD_SECRET_LETTERS.find((letter) =>
      wordsOf(letter).every((words) => read.includes(words)),
    ) ?? null
  )
}

export const maskedSubjectOf = (letter: DashboardSystemLetter): string =>
  letter.subject.replace(DASHBOARD_SLOT, DASHBOARD_SYSTEM_SECRET_MASK)

export const sealedLetter = async (
  ports: DashboardPorts,
  letter: DashboardSecretLetter,
): Promise<string | null> =>
  ports.vault
    ? ports.vault.seal(
        JSON.stringify({
          subject: letter.subject,
          text: letter.text.slice(0, DASHBOARD_SECRET_LETTER_TEXT_MAX),
        } satisfies DashboardSecretLetter),
      )
    : null

const isFor = ({ actor, asTool }: DashboardContext, row: DashboardInboundRow): boolean =>
  asTool !== true &&
  actor.kind === DASHBOARD_ACTOR_KINDS.SESSION &&
  bareAddressOf(actor.email) === bareAddressOf(row.to)

export const letterOpened = async (
  context: DashboardContext,
  row: DashboardInboundRow,
): Promise<DashboardInboundRow> => {
  if (row.bodyCause !== DASHBOARD_INBOUND_BODY_CAUSES.PRIVATE) return row
  if (!row.sealedLetter || !isFor(context, row)) return row
  const opened = await context.ports.vault?.open(row.sealedLetter)
  if (!opened) return row
  const { subject, text } = JSON.parse(opened) as DashboardSecretLetter
  return { ...row, subject, text, bodyCause: null }
}
