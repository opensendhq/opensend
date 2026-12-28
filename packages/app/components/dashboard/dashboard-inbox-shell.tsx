import { DashboardInboxRemoveDialog } from '@/components/dashboard/dashboard-inbox-remove-dialog'
import type { DashboardInboxShellProps } from '@/types/interfaces/dashboard-inboxes'
import { DashboardInboxTitle } from '@/components/dashboard/dashboard-inbox-title'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'
import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import { dashboardInboxTabItems } from '@/constants/dashboard-inbox-tabs'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { useDashboardInbox } from '@/hooks/use-dashboard-inbox'
import { MoreMenu } from '@repo/ui/components/more-menu'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { m } from '@repo/messages/paraglide/messages'
import { Trash } from '@phosphor-icons/react'
import { useNavigate } from 'react-router'
import { useMemo, useState } from 'react'

export function DashboardInboxShell({
  tab,
  action,
  toolbar,
  contentLabel,
  children,
}: DashboardInboxShellProps) {
  const { id, inbox } = useDashboardInbox()
  const navigate = useNavigate()
  const [removing, setRemoving] = useState(false)
  const tabItems = useMemo(() => dashboardInboxTabItems(id), [id])

  const data = inbox.data

  if (inbox.isError && !data) {
    return (
      <DashboardMissing
        eyebrow={m['dashboard.inbox.eyebrow']()}
        description={m['dashboard.inbox.notLoaded']()}
        backHref={dashboardPath(DASHBOARD_SCREENS.INBOXES)}
        onRetry={() => void inbox.refetch()}
      />
    )
  }

  const named = data !== undefined && data.name !== data.address

  return (
    <ShellPage
      eyebrow={m['dashboard.inbox.eyebrow']()}
      title={
        <DashboardInboxTitle
          name={data?.name ?? DASHBOARD_LOADING_TITLE()}
          unread={data?.unread ?? 0}
          receiving={data?.receiving ?? true}
          forwarding={data ? data.receivingAddress !== null : false}
        />
      }
      description={named ? data.address : m['dashboard.inbox.description']()}
      contentLabel={contentLabel}
      tabs={
        <PageTabs aria-label={m['dashboard.inbox.tabs.label']()} value={tab} items={tabItems} />
      }
      actions={
        <>
          <MoreMenu header iconOnly>
            <MenuActionItem
              icon={Trash}
              label={m['dashboard.inboxes.deleteInbox']()}
              variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
              onSelect={() => setRemoving(true)}
            />
          </MoreMenu>
          {action}
        </>
      }
      toolbar={toolbar}
    >
      {children}
      <DashboardInboxRemoveDialog
        inbox={removing && data ? data : null}
        onClose={() => setRemoving(false)}
        onRemoved={() =>
          void navigate(dashboardPath(DASHBOARD_SCREENS.INBOXES), { viewTransition: true })
        }
      />
    </ShellPage>
  )
}
