import { AdminFilterMenu } from '@/components/admin-filter-menu'
import { AdminPager } from '@/components/admin-pager'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_USER_COLUMNS } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import {
  ADMIN_USER_FILTER_SECTIONS,
} from '@/constants/admin-filters'
import { ADMIN_USER_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminUsersRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminUserItem } from '@/lib/admin-rows'
import type { AdminQuery } from '@/types/types/admin-data'
import { MagnifyingGlass, Users } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { SearchField } from '@repo/ui/components/search-field'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminUsers() {
  const rows = useAdminList(ADMIN_USER_FILTERS)
  const time = useAdminTime(ADMIN_TIME_KINDS.SPAN)
  const query: AdminQuery = {
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.METHOD]: rows.filterOf(ADMIN_QUERY.METHOD),
    [ADMIN_QUERY.VERIFIED]: rows.filterOf(ADMIN_QUERY.VERIFIED),
    [ADMIN_QUERY.TWO_FACTOR]: rows.filterOf(ADMIN_QUERY.TWO_FACTOR),
    ...time.query,
    ...rows.window,
  }
  const list = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.USERS, query],
    queryFn: () => adminDataOf(adminUsersRead(query)),
    placeholderData: keepPreviousData,
  })

  return (
    <ShellPage
      title={m['admin.users.title']()}
      description={m['admin.users.description']()}
      contentLabel={m['admin.list.results']()}
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={m['admin.users.searchLabel']()}
            placeholder={m['admin.users.searchPlaceholder']()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <AdminFilterMenu label={m['admin.filters.label']()} list={rows} sections={ADMIN_USER_FILTER_SECTIONS()} />
          <AdminTimeFilter
            toolbar
            label={m['admin.time.joined']()}
            time={time}
            kind={ADMIN_TIME_KINDS.SPAN}
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(adminUserItem)}
          columns={ADMIN_USER_COLUMNS()}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          rowHref={(row) => fillPath(ADMIN_APP_PATHS.USER, { id: row.id })}
          rowLabel={(row) => row.email}
          empty={adminEmpty(
            rows.narrowed || time.chosen,
            {
              icon: Users,
              title: m['admin.users.emptyTitle'](),
              description: m['admin.users.emptyDescription'](),
            },
            {
              icon: MagnifyingGlass,
              title: m['admin.users.noMatchTitle'](),
              description: m['admin.users.noMatchDescription'](),
            },
          )}
        />
        <AdminPager
          list={rows}
          total={list.data?.total}
          failed={list.isError && !list.data}
          noun={m['admin.users.noun']()}
        />
      </div>
    </ShellPage>
  )
}
