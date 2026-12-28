import type { DashboardThreadPlaceNoticeProps } from '@/types/interfaces/dashboard-thread'
import { DASHBOARD_INBOX_FOLDERS } from '@repo/api/constants/dashboard-inboxes'
import { DASHBOARD_THREAD_ACT_LOOKS } from '@/constants/dashboard-thread-copy'
import { DASHBOARD_THREAD_ACTS, DASHBOARD_THREAD_EDITS } from '@/constants/dashboard-threads'
import { Trash, WarningOctagon } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { dashboardDay } from '@/lib/dashboard-format'
import { Button } from '@repo/ui/components/button'
import { Notice } from '@repo/ui/components/notice'

export function DashboardThreadPlaceNotice({
  thread,
  blocked,
  onEdit,
  onUnblock,
}: DashboardThreadPlaceNoticeProps) {
  const trashed = thread.folder === DASHBOARD_INBOX_FOLDERS.TRASH
  if (!trashed && thread.folder !== DASHBOARD_INBOX_FOLDERS.SPAM) return null

  const act = trashed ? DASHBOARD_THREAD_ACTS.INBOX : DASHBOARD_THREAD_ACTS.NOT_SPAM
  const edit = DASHBOARD_THREAD_EDITS[act]
  const held = trashed ? null : blocked

  return (
    <Notice icon={trashed ? Trash : WarningOctagon}>
      <span className="min-w-0 flex-1">
        {trashed
          ? thread.deletesAt
            ? m['dashboard.thread.inTrash']({ when: dashboardDay(thread.deletesAt) })
            : m['dashboard.thread.inTrashNow']()
          : held
            ? m['dashboard.thread.inSpamBlocked']({ sender: held })
            : m['dashboard.thread.inSpam']()}
      </span>
      <Button
        type="button"
        size="tiny"
        variant="outline"
        onClick={() => {
          if (held) onUnblock()
          else if (edit) onEdit(edit)
        }}
      >
        {held
          ? m['dashboard.inbox.unblockSender']()
          : DASHBOARD_THREAD_ACT_LOOKS[act].label()}
      </Button>
    </Notice>
  )
}
