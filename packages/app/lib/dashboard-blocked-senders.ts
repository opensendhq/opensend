import { DASHBOARD_INBOX_AT } from '@/constants/dashboard-inbox-copy'
import type { DashboardBlockedItem } from '@/types/interfaces/dashboard-inboxes'
import type { DashboardApiInbox, DashboardApiThreadEmail } from '@/types/types/dashboard-api'
import {
  DASHBOARD_BLOCKED_DOMAIN,
  DASHBOARD_INBOX_DIRECTIONS,
} from '@repo/api/constants/dashboard-inboxes'
import { bareAddressOf } from '@repo/api/mail-address'
import { EMAIL } from '@repo/ui/constants/lib'

export const blockedEntryTyped = (typed: string): string => {
  const entry = bareAddressOf(typed)
  return entry === '' || entry.includes(DASHBOARD_INBOX_AT)
    ? entry
    : `${DASHBOARD_INBOX_AT}${entry}`
}

export const blockedEntryFits = (entry: string): boolean =>
  DASHBOARD_BLOCKED_DOMAIN.test(entry) || EMAIL.test(entry)

export const blockedItemOf = (entry: string): DashboardBlockedItem => ({
  id: entry,
  wholeDomain: entry.startsWith(DASHBOARD_INBOX_AT),
})

export const senderToBlock = (
  email: DashboardApiThreadEmail | undefined,
  inbox: DashboardApiInbox | undefined,
): string | null => {
  if (!email || !inbox || email.direction !== DASHBOARD_INBOX_DIRECTIONS.INBOUND) return null
  const sender = bareAddressOf(email.from)
  return sender === inbox.address || !EMAIL.test(sender) ? null : sender
}
