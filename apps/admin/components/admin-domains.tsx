import { AdminPager } from '@/components/admin-pager'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_DOMAIN_LIST_COLUMNS } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import {
  ADMIN_DOMAIN_STATUS_OPTIONS,
  ADMIN_RECEIVING_OPTIONS,
  ADMIN_REGION_OPTIONS,
} from '@/constants/admin-filters'
import { ADMIN_DOMAIN_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminDomainsRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminFilterKept, adminFilterShown } from '@/lib/admin-filter'
import { adminDomainListItem } from '@/lib/admin-rows'
import type { AdminQuery } from '@/types/types/admin-data'
import { Globe, MagnifyingGlass, X } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { fillPath } from '@repo/api/constants/paths'
import { DashboardFilterSelect } from '@repo/app/components/dashboard/dashboard-filter-select'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { SearchField } from '@repo/ui/components/search-field'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminDomains() {
  const rows = useAdminList(ADMIN_DOMAIN_FILTERS)
  const time = useAdminTime(ADMIN_TIME_KINDS.SPAN)
  const workspace = rows.filterOf(ADMIN_QUERY.WORKSPACE)
  const query: AdminQuery = {
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.STATUS]: rows.filterOf(ADMIN_QUERY.STATUS),
    [ADMIN_QUERY.REGION]: rows.filterOf(ADMIN_QUERY.REGION),
    [ADMIN_QUERY.RECEIVING]: rows.filterOf(ADMIN_QUERY.RECEIVING),
    [ADMIN_QUERY.WORKSPACE]: workspace,
    ...time.query,
    ...rows.window,
  }
  const list = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.DOMAINS, query],
    queryFn: () => adminDataOf(adminDomainsRead(query)),
    placeholderData: keepPreviousData,
  })

  return (
    <ShellPage
      title={m['admin.domains.title']()}
      description={m['admin.domains.description']()}
      contentLabel={m['admin.list.results']()}
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={m['admin.domains.searchLabel']()}
            placeholder={m['admin.domains.searchPlaceholder']()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label={m['admin.domains.statusLabel']()}
            value={adminFilterShown(rows.filterOf(ADMIN_QUERY.STATUS))}
            onValueChange={(value) => rows.setFilter(ADMIN_QUERY.STATUS, adminFilterKept(value))}
            options={ADMIN_DOMAIN_STATUS_OPTIONS()}
          />
          <DashboardFilterSelect
            label={m['admin.domains.regionLabel']()}
            value={adminFilterShown(rows.filterOf(ADMIN_QUERY.REGION))}
            onValueChange={(value) => rows.setFilter(ADMIN_QUERY.REGION, adminFilterKept(value))}
            options={ADMIN_REGION_OPTIONS()}
          />
          <DashboardFilterSelect
            label={m['admin.domains.receivingLabel']()}
            value={adminFilterShown(rows.filterOf(ADMIN_QUERY.RECEIVING))}
            onValueChange={(value) =>
              rows.setFilter(ADMIN_QUERY.RECEIVING, adminFilterKept(value))
            }
            options={ADMIN_RECEIVING_OPTIONS()}
          />
          <AdminTimeFilter
            toolbar
            label={m['admin.time.added']()}
            time={time}
            kind={ADMIN_TIME_KINDS.SPAN}
          />
          {workspace ? (
            <Button
              variant="outline"
              size="sm"
              aria-label={m['admin.domains.workspaceClear']()}
              onClick={() => rows.setFilter(ADMIN_QUERY.WORKSPACE, '')}
            >
              {m['admin.domains.workspaceChip']({ id: workspace })}
              <X aria-hidden />
            </Button>
          ) : null}
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(adminDomainListItem)}
          columns={ADMIN_DOMAIN_LIST_COLUMNS()}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          rowHref={(row) => fillPath(ADMIN_APP_PATHS.DOMAIN, { id: row.id })}
          rowLabel={(row) => row.name}
          empty={adminEmpty(
            rows.narrowed || time.chosen,
            {
              icon: Globe,
              title: m['admin.domains.emptyTitle'](),
              description: m['admin.domains.emptyDescription'](),
            },
            {
              icon: MagnifyingGlass,
              title: m['admin.domains.noMatchTitle'](),
              description: m['admin.domains.noMatchDescription'](),
            },
          )}
        />
        <AdminPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['admin.domains.noun']()}
        />
      </div>
    </ShellPage>
  )
}
