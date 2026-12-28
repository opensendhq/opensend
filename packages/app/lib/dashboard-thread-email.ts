import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import type { DashboardLetter } from '@/types/interfaces/dashboard-composer'
import type {
  DashboardApiThreadEmail,
  DashboardApiThreadFile,
} from '@/types/types/dashboard-api'
import { isShownIn } from '@/lib/dashboard-letters'
import { DASHBOARD_SENDER_CHECKS } from '@repo/api/constants/dashboard-inbound'
import { DASHBOARD_INBOX_DIRECTIONS } from '@repo/api/constants/dashboard-inboxes'
import { bareAddressOf } from '@repo/api/mail-address'
import { m } from '@repo/messages/paraglide/messages'

export const threadEmailPath = ({
  id,
  direction,
}: Pick<DashboardApiThreadEmail, 'id' | 'direction'>): string =>
  dashboardPath(
    direction === DASHBOARD_INBOX_DIRECTIONS.INBOUND
      ? DASHBOARD_SCREENS.RECEIVED_EMAIL
      : DASHBOARD_SCREENS.EMAIL,
    id,
  )

export const answersElsewhere = ({
  direction,
  from,
  replyTo,
}: Pick<DashboardApiThreadEmail, 'direction' | 'from' | 'replyTo'>): string[] => {
  if (direction !== DASHBOARD_INBOX_DIRECTIONS.INBOUND) return []
  const writer = bareAddressOf(from)
  return [...new Set(replyTo.map(bareAddressOf))].filter((address) => address !== writer)
}

export const strayAnswer = (
  email: DashboardApiThreadEmail | undefined,
  { to, cc, bcc }: Pick<DashboardLetter, 'to' | 'cc' | 'bcc'>,
): string | null => {
  if (!email) return null
  const sure = email.senderCheck === DASHBOARD_SENDER_CHECKS.VERIFIED && !email.newcomer
  if (sure) return null
  const elsewhere = answersElsewhere(email)
  return [...to, ...cc, ...bcc].find((address) => elsewhere.includes(bareAddressOf(address))) ?? null
}

export const threadFileName = (file: DashboardApiThreadFile): string =>
  file.filename || m['dashboard.thread.unnamedFile']()

export const filesMissing = (files: DashboardApiThreadFile[]): string[] => {
  const names = new Map<string, string[]>()
  for (const file of files) {
    if (file.downloadUrl) continue
    const reason = file.reason ?? m['dashboard.thread.notKept']()
    names.set(reason, [...(names.get(reason) ?? []), threadFileName(file)])
  }
  return [...names].map(([reason, held]) =>
    m['dashboard.thread.missingFiles']({ names: held.join(', '), reason }),
  )
}

export const filesListed = <File extends Pick<DashboardApiThreadFile, 'contentId' | 'inlineUrl'>>(
  files: readonly File[],
  html: string,
): File[] =>
  files.filter(({ contentId, inlineUrl }) => !(inlineUrl !== null && isShownIn(contentId, html)))
