import { AdminPager } from '@/components/admin-pager'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_ACTIVITY_COLUMNS } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import { ADMIN_ACTIVITY_KIND_OPTIONS } from '@/constants/admin-filters'
import { ADMIN_ACTIVITY_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminUserActivityRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminFilterKept, adminFilterShown } from '@/lib/admin-filter'
import { adminActivityItem } from '@/lib/admin-rows'
import type { AdminUserVisitsProps } from '@/types/interfaces/admin-data'
import type { AdminQuery } from '@/types/types/admin-data'
import { CursorClick, MagnifyingGlass } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { fillPath } from '@repo/api/constants/paths'
import { DashboardFilterSelect } from '@repo/app/components/dashboard/dashboard-filter-select'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { SearchField } from '@repo/ui/components/search-field'
import { SHELL_TOOLBAR_CLASS } from '@repo/ui/constants/shell'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminUserActivity({ userId }: AdminUserVisitsProps) {
  const rows = useAdminList(ADMIN_ACTIVITY_FILTERS)
  const time = useAdminTime(ADMIN_TIME_KINDS.SPAN)
  const query: AdminQuery = {
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.KIND]: rows.filterOf(ADMIN_QUERY.KIND),
    ...time.query,
    ...rows.window,
  }
  const list = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.USER_ACTIVITY, userId, query],
    queryFn: () => adminDataOf(adminUserActivityRead(userId, query)),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="grid gap-3">
      <div
        role="group"
        aria-label={m['admin.activity.filtersLabel']()}
        className={SHELL_TOOLBAR_CLASS}
      >
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={m['admin.activity.searchLabel']()}
          placeholder={m['admin.activity.searchPlaceholder']()}
        />
        <DashboardFilterSelect
          label={m['admin.activity.kindLabel']()}
          value={adminFilterShown(rows.filterOf(ADMIN_QUERY.KIND))}
          onValueChange={(value) => rows.setFilter(ADMIN_QUERY.KIND, adminFilterKept(value))}
          options={ADMIN_ACTIVITY_KIND_OPTIONS()}
        />
        <AdminTimeFilter
          toolbar
          label={m['admin.time.label']()}
          time={time}
          kind={ADMIN_TIME_KINDS.SPAN}
        />
      </div>
      <DataTable
        items={list.data?.data.map(adminActivityItem)}
        columns={ADMIN_ACTIVITY_COLUMNS()}
        itemKey={(row) => row.id}
        isLoading={list.isPending}
        isError={list.isError}
        onRetry={() => void list.refetch()}
        rowHref={(row) => fillPath(ADMIN_APP_PATHS.ACTIVITY, { id: row.id })}
        rowLabel={(row) => row.what}
        empty={adminEmpty(
          rows.narrowed || time.chosen,
          {
            icon: CursorClick,
            title: m['admin.activity.emptyTitle'](),
            description: m['admin.activity.emptyDescription'](),
          },
          {
            icon: MagnifyingGlass,
            title: m['admin.activity.noMatchTitle'](),
            description: m['admin.activity.noMatchDescription'](),
          },
        )}
      />
      <AdminPager
        list={rows}
        total={list.data?.total}
        failed={list.isError}
        noun={m['admin.activity.noun']()}
      />
    </div>
  )
}
