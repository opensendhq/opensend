import { SITE_INBOXES_AGES, SITE_INBOXES_THREADS } from '@/constants/site-inboxes-mail'
import type { DashboardThreadItem } from '@/types/interfaces/dashboard-threads'
import { DASHBOARD_INBOX_FOLDERS } from '@repo/api/constants/dashboard-inboxes'

export const siteInboxesThreads = (tick = 0): DashboardThreadItem[] => {
  const count = SITE_INBOXES_THREADS.length
  return SITE_INBOXES_AGES().flatMap((active, offset) => {
    const thread = SITE_INBOXES_THREADS[(((offset - tick) % count) + count) % count]
    if (!thread) return []
    const { id, subject, unread, labels, assignee } = thread
    const state = {
      id,
      subject,
      labels,
      assignee,
      read: !unread,
      folder: DASHBOARD_INBOX_FOLDERS.INBOX,
    }
    return [{ ...thread, active, matchedEmailId: null, state }]
  })
}
