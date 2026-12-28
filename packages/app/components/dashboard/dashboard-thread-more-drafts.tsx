import type { DashboardThreadMoreDraftsProps } from '@/types/interfaces/dashboard-thread'
import { dashboardInboxPath } from '@/constants/dashboard-inbox-tabs'
import { DASHBOARD_INBOX_TABS } from '@/constants/dashboard-tabs'
import { NotePencil } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Notice } from '@repo/ui/components/notice'
import { PageLink } from '@repo/ui/components/page-link'

export function DashboardThreadMoreDrafts({ thread }: DashboardThreadMoreDraftsProps) {
  const more = thread.drafts - thread.openDrafts.length
  if (more <= 0) return null

  return (
    <Notice icon={NotePencil}>
      <span className="min-w-0 flex-1">
        {more === 1
          ? m['dashboard.thread.oneMoreDraft']()
          : m['dashboard.thread.moreDrafts']({ count: more })}
      </span>
      <Button asChild size="tiny" variant="outline">
        <PageLink
          to={dashboardInboxPath(thread.inboxId, DASHBOARD_INBOX_TABS.DRAFTS)}
          viewTransition
          className="no-underline"
        >
          {m['dashboard.thread.openDrafts']()}
        </PageLink>
      </Button>
    </Notice>
  )
}
