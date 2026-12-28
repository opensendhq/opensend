import type { DashboardInboxCrumbsProps } from '@/types/interfaces/dashboard-thread'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { ShellCrumbsContext } from '@repo/ui/lib/shell-crumbs-context'
import { dashboardInboxPath } from '@/constants/dashboard-inbox-tabs'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardInboxCrumbs({ inbox, children }: DashboardInboxCrumbsProps) {
  return (
    <ShellCrumbsContext
      value={
        <Breadcrumbs
          ancestors
          aria-label={m['dashboard.frame.breadcrumb']()}
          items={[
            {
              id: DASHBOARD_SCREENS.INBOXES,
              label: m['dashboard.screens.screenList.inboxes.title'](),
              href: dashboardPath(DASHBOARD_SCREENS.INBOXES),
            },
            ...(inbox
              ? [{ id: inbox.id, label: inbox.address, href: dashboardInboxPath(inbox.id) }]
              : []),
          ]}
        />
      }
    >
      {children}
    </ShellCrumbsContext>
  )
}
