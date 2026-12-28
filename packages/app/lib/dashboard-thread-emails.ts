import type { DashboardThreadEmailsShown } from '@/types/interfaces/dashboard-thread'
import type { DashboardApiThreadEmail } from '@/types/types/dashboard-api'
import {
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_THREAD_EMAILS_MAX,
} from '@repo/api/constants/dashboard-inboxes'

export const threadEmailsShown = (
  pages: readonly (readonly DashboardApiThreadEmail[] | undefined)[],
  first: number,
  wanted: number,
): DashboardThreadEmailsShown => {
  const end = pages.findLastIndex((page) => page !== undefined)
  if (end < 0) return { emails: [], earlier: 0 }
  const begin = pages.findLastIndex((page, index) => index < end && page === undefined) + 1
  const loaded = pages.slice(begin, end + 1).flatMap((page) => page ?? [])
  const emails = wanted === 0 ? [] : loaded.slice(-wanted)
  const before = (first + begin) * DASHBOARD_THREAD_EMAILS_MAX
  return { emails, earlier: before + loaded.length - emails.length }
}

export const emailToAnswer = (
  emails: readonly DashboardApiThreadEmail[],
): DashboardApiThreadEmail | undefined =>
  emails.findLast(({ direction }) => direction === DASHBOARD_INBOX_DIRECTIONS.INBOUND) ??
  emails.at(-1)
