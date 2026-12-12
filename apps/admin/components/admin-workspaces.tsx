import { AdminPager } from '@/components/admin-pager'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_WORKSPACE_COLUMNS } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import { ADMIN_PLAN_OPTIONS } from '@/constants/admin-filters'
import { ADMIN_WORKSPACE_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminWorkspacesRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminFilterKept, adminFilterShown } from '@/lib/admin-filter'
import { adminWorkspaceItem } from '@/lib/admin-rows'
import type { AdminQuery } from '@/types/types/admin-data'
import { Buildings, MagnifyingGlass } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { fillPath } from '@repo/api/constants/paths'
import { DashboardFilterSelect } from '@repo/app/components/dashboard/dashboard-filter-select'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { SearchField } from '@repo/ui/components/search-field'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminWorkspaces() {
  const rows = useAdminList(ADMIN_WORKSPACE_FILTERS)
  const time = useAdminTime(ADMIN_TIME_KINDS.SPAN)
  const query: AdminQuery = {
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.PLAN]: rows.filterOf(ADMIN_QUERY.PLAN),
    ...time.query,
    ...rows.window,
  }
  const list = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.WORKSPACES, query],
    queryFn: () => adminDataOf(adminWorkspacesRead(query)),
    placeholderData: keepPreviousData,
  })

  return (
    <ShellPage
      title={m['admin.workspaces.title']()}
      description={m['admin.workspaces.description']()}
      contentLabel={m['admin.list.results']()}
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={m['admin.workspaces.searchLabel']()}
            placeholder={m['admin.workspaces.searchPlaceholder']()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label={m['admin.workspaces.planLabel']()}
            value={adminFilterShown(rows.filterOf(ADMIN_QUERY.PLAN))}
            onValueChange={(value) => rows.setFilter(ADMIN_QUERY.PLAN, adminFilterKept(value))}
            options={ADMIN_PLAN_OPTIONS()}
          />
          <AdminTimeFilter
            toolbar
            label={m['admin.time.created']()}
            time={time}
            kind={ADMIN_TIME_KINDS.SPAN}
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(adminWorkspaceItem)}
          columns={ADMIN_WORKSPACE_COLUMNS()}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          rowHref={(row) => fillPath(ADMIN_APP_PATHS.WORKSPACE, { id: row.id })}
          rowLabel={(row) => row.name}
          empty={adminEmpty(
            rows.narrowed || time.chosen,
            {
              icon: Buildings,
              title: m['admin.workspaces.emptyTitle'](),
              description: m['admin.workspaces.emptyDescription'](),
            },
            {
              icon: MagnifyingGlass,
              title: m['admin.workspaces.noMatchTitle'](),
              description: m['admin.workspaces.noMatchDescription'](),
            },
          )}
        />
        <AdminPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['admin.workspaces.noun']()}
        />
      </div>
    </ShellPage>
  )
}
