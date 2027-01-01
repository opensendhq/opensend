import { ADMIN_LETTERS_TOP, ADMIN_PAGE_PARAMS, ADMIN_SYSTEM_MAILS_TABS } from '@/constants/admin-data'
import { ADMIN_LETTER_LABELS, ADMIN_LETTER_MOMENTS } from '@/constants/admin-labels'
import { adminLabel, adminTimePoints } from '@/lib/admin-format'
import { adminTimeQuery } from '@/lib/admin-params'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_QUERY, ADMIN_SYSTEM_MAIL_HAPPENINGS } from '@repo/api/constants/admin-contract'
import type { AdminQuery } from '@/types/types/admin-data'
import type {
  AdminCount,
  AdminSystemMailLetter,
  AdminSystemMailTotals,
  AdminSystemMailsSummary,
} from '@repo/api/types/interfaces/admin-contract'
import { m } from '@repo/messages/paraglide/messages'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'
import type { StackRow, StackSeries } from '@repo/ui/types/types/analytics'

export const adminMailProblemCounts = (
  totals: AdminSystemMailTotals | undefined,
): AdminCount[] =>
  [
    { id: ADMIN_SYSTEM_MAIL_HAPPENINGS.BOUNCED, count: totals?.bounced ?? 0 },
    { id: ADMIN_SYSTEM_MAIL_HAPPENINGS.FAILED, count: totals?.failed ?? 0 },
    { id: ADMIN_SYSTEM_MAIL_HAPPENINGS.SUPPRESSED, count: totals?.suppressed ?? 0 },
    { id: ADMIN_SYSTEM_MAIL_HAPPENINGS.COMPLAINED, count: totals?.complained ?? 0 },
  ].filter(({ count }) => count > 0)

export const adminMailProblems = (totals: AdminSystemMailTotals | undefined): number =>
  totals?.problem ?? 0

const mailsPath = (query: AdminQuery): string => {
  const given = Object.entries({
    [ADMIN_PAGE_PARAMS.TAB]: ADMIN_SYSTEM_MAILS_TABS.EMAILS,
    ...query,
  }).flatMap(([name, value]): string[][] => (value ? [[name, String(value)]] : []))
  return `${ADMIN_APP_PATHS.SYSTEM_MAILS}?${new URLSearchParams(given)}`
}

export const adminMailProblemsPath = (time: TimeFilterValues): string =>
  mailsPath({
    [ADMIN_QUERY.HAPPENED]: ADMIN_SYSTEM_MAIL_HAPPENINGS.PROBLEM,
    ...adminTimeQuery(time),
  })

export const adminGivenUpPath = (letter: string, workspaceId: string): string =>
  mailsPath({
    [ADMIN_QUERY.HAPPENED]: ADMIN_SYSTEM_MAIL_HAPPENINGS.FAILED,
    [ADMIN_QUERY.LETTER]: letter,
    [ADMIN_QUERY.WORKSPACE]: workspaceId,
  })

export const adminMailSeries = (summary: AdminSystemMailsSummary | undefined): StackSeries[] => [
  {
    id: 'emails',
    label: m['admin.systemMails.sent'](),
    total: summary?.totals.emails ?? 0,
    slot: 0,
  },
  {
    id: 'opened',
    label: m['admin.systemMails.opened'](),
    total: summary?.totals.opened ?? 0,
    slot: 1,
  },
  {
    id: 'clicked',
    label: m['admin.systemMails.clicked'](),
    total: summary?.totals.clicked ?? 0,
    slot: 2,
  },
]

export const adminMailRows = (summary: AdminSystemMailsSummary | undefined): StackRow[] => {
  const days = summary?.days ?? []
  const points = adminTimePoints(days.map((entry) => ({ day: entry.day, value: entry.emails })))
  return points.map((point, index) => ({
    tick: point.tick,
    tooltipLabel: point.tooltipLabel,
    emails: point.count,
    opened: days[index]?.opened ?? 0,
    clicked: days[index]?.clicked ?? 0,
  }))
}

export const adminTopLetters = (summary: AdminSystemMailsSummary | undefined): AdminCount[] =>
  (summary?.letters ?? [])
    .slice(0, ADMIN_LETTERS_TOP)
    .map(({ letter, emails }) => ({ id: letter, count: emails }))

const unsent = (letter: string): AdminSystemMailLetter => ({
  letter,
  lastAt: null,
  emails: 0,
  delivered: 0,
  opened: 0,
  clicked: 0,
  delayed: 0,
  bounced: 0,
  complained: 0,
  suppressed: 0,
  failed: 0,
  problem: 0,
})

export const adminLetters = (
  summary: AdminSystemMailsSummary,
  search: string,
): AdminSystemMailLetter[] => {
  const sent = new Map(summary.letters.map((row) => [row.letter, row]))
  const known = Object.keys(ADMIN_LETTER_LABELS)
  const others = summary.letters.filter(({ letter }) => !known.includes(letter))
  const wanted = search.toLowerCase()
  return [...known.map((letter) => sent.get(letter) ?? unsent(letter)), ...others]
    .filter(({ letter }) =>
      [letter, adminLabel(ADMIN_LETTER_LABELS, letter), adminLabel(ADMIN_LETTER_MOMENTS, letter)]
        .some((text) => text.toLowerCase().includes(wanted)),
    )
    .toSorted((left, right) => right.emails - left.emails)
}
