import { DashboardInboxCreateDialog } from '@/components/dashboard/dashboard-inbox-create-dialog'
import { DashboardInboxRemoveDialog } from '@/components/dashboard/dashboard-inbox-remove-dialog'
import { DASHBOARD_INBOX_TAB_PARAM, DASHBOARD_INBOX_TABS } from '@/constants/dashboard-tabs'
import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DASHBOARD_INBOXES_DESCRIPTION } from '@/constants/dashboard-inbox-copy'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import type { DashboardInboxItem } from '@/types/interfaces/dashboard-inboxes'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_INBOX_COLUMNS } from '@/constants/dashboard-inbox-lists'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { DataTable } from '@repo/ui/components/data-table'
import { GearSix, Trash } from '@phosphor-icons/react'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { inboxRowOf } from '@/lib/dashboard-inbox-rows'
import { m } from '@repo/messages/paraglide/messages'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'

export function DashboardInboxes() {
  const columns = useMemo(() => DASHBOARD_INBOX_COLUMNS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { creating, setCreating } = useDesignSystemCreate()
  const [removing, setRemoving] = useState<DashboardInboxItem | null>(null)
  const rows = useDashboardList()
  const exporter = useDashboardExport(DASHBOARD_SCREENS.INBOXES, (window) =>
    queryClient.query(
      api.inboxes.list.queryOptions({
        q: rows.search,
        limit: window.limit,
        offset: window.offset,
      }),
    ),
  )
  const list = useQuery(
    api.inboxes.list.queryOptions(
      { q: rows.search, ...rows.window },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.STEADY },
    ),
  )

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.INBOXES]?.()}
      description={DASHBOARD_INBOXES_DESCRIPTION()}
      contentLabel={m['dashboard.inboxes.results']()}
      actions={
        <>
          <DashboardExportMenu exporter={exporter} />
          <DashboardKeyAction
            screen={DASHBOARD_SCREENS.INBOXES}
            data-demo="new-inbox"
            onClick={() => setCreating(true)}
          />
        </>
      }
      toolbar={
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={m['dashboard.inboxes.search']()}
          placeholder={m['dashboard.inboxes.searchPlaceholder']()}
          className={SEARCH_TOOLBAR_CLASS}
        />
      }
    >
      <div className="grid gap-3" data-demo="inbox-list">
        <DataTable
          items={list.data?.data.map(inboxRowOf)}
          columns={[
            ...columns,
            dashboardActionsColumn<DashboardInboxItem>((row) => (
              <DashboardRowMenu
                label={m['dashboard.inboxes.actionsFor']({ address: row.address })}
                actions={[
                  {
                    id: 'settings',
                    label: m['dashboard.inboxes.settings'](),
                    icon: GearSix,
                    onSelect: () =>
                      void navigate(
                        {
                          pathname: dashboardPath(DASHBOARD_SCREENS.INBOX, row.id),
                          search: `?${DASHBOARD_INBOX_TAB_PARAM}=${DASHBOARD_INBOX_TABS.SETTINGS}`,
                        },
                        { viewTransition: true },
                      ),
                  },
                  {
                    id: 'delete',
                    label: m['dashboard.inboxes.deleteInbox'](),
                    icon: Trash,
                    destructive: true,
                    onSelect: () => setRemoving(row),
                  },
                ]}
              />
            )),
          ]}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          rowHref={(row) => dashboardPath(DASHBOARD_SCREENS.INBOX, row.id)}
          rowLabel={(row) => row.address}
          empty={dashboardEmpty(DASHBOARD_SCREENS.INBOXES, Boolean(rows.search), () =>
            setCreating(true),
          )}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.inboxes.noun']()}
        />
      </div>

      <DashboardInboxCreateDialog open={creating} onOpenChange={setCreating} />
      <DashboardInboxRemoveDialog
        inbox={removing}
        onClose={() => setRemoving(null)}
        onRemoved={() => setRemoving(null)}
      />
    </ShellPage>
  )
}
