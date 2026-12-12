import { AdminFilterMenu } from '@/components/admin-filter-menu'
import { AdminPager } from '@/components/admin-pager'
import { ADMIN_VISIT_COLUMNS } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE } from '@/constants/admin-data'
import {
  ADMIN_BROWSER_IDS,
  ADMIN_DEVICE_IDS,
  ADMIN_KIND_OPTIONS,
  ADMIN_SIGNED_OPTIONS,
  ADMIN_SURFACE_OPTIONS,
  ADMIN_SYSTEM_IDS,
  adminShareOptions,
} from '@/constants/admin-filters'
import {
  ADMIN_BROWSER_LABELS,
  ADMIN_DEVICE_LABELS,
  ADMIN_SYSTEM_LABELS,
} from '@/constants/admin-labels'
import { ADMIN_VISIT_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { adminVisitsRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminCountry, adminLabel } from '@/lib/admin-format'
import { adminVisitItem } from '@/lib/admin-rows'
import { adminShareIds } from '@/lib/admin-visits'
import type { AdminFilterSection, AdminVisitsListProps } from '@/types/interfaces/admin-data'
import type { AdminQuery } from '@/types/types/admin-data'
import { Footprints, MagnifyingGlass, X } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { SearchField } from '@repo/ui/components/search-field'
import { SHELL_TOOLBAR_CLASS } from '@repo/ui/constants/shell'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminVisitsList({ time, countries }: AdminVisitsListProps) {
  const rows = useAdminList(ADMIN_VISIT_FILTERS)
  const country = rows.filterOf(ADMIN_QUERY.COUNTRY)
  const network = rows.filterOf(ADMIN_QUERY.NETWORK)
  const query: AdminQuery = {
    ...time.query,
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.KIND]: rows.filterOf(ADMIN_QUERY.KIND),
    [ADMIN_QUERY.SIGNED]: rows.filterOf(ADMIN_QUERY.SIGNED),
    [ADMIN_QUERY.SURFACE]: rows.filterOf(ADMIN_QUERY.SURFACE),
    [ADMIN_QUERY.NETWORK]: network,
    [ADMIN_QUERY.COUNTRY]: country,
    [ADMIN_QUERY.BROWSER]: rows.filterOf(ADMIN_QUERY.BROWSER),
    [ADMIN_QUERY.SYSTEM]: rows.filterOf(ADMIN_QUERY.SYSTEM),
    [ADMIN_QUERY.DEVICE]: rows.filterOf(ADMIN_QUERY.DEVICE),
    ...rows.window,
  }
  const list = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.VISITS, query],
    queryFn: () => adminDataOf(adminVisitsRead(query)),
    placeholderData: keepPreviousData,
  })
  const sections: AdminFilterSection[] = [
    { name: ADMIN_QUERY.KIND, title: m['admin.visits.kindLabel'](), options: ADMIN_KIND_OPTIONS() },
    {
      name: ADMIN_QUERY.SIGNED,
      title: m['admin.visits.signedLabel'](),
      options: ADMIN_SIGNED_OPTIONS(),
    },
    {
      name: ADMIN_QUERY.SURFACE,
      title: m['admin.visits.surfaceLabel'](),
      options: ADMIN_SURFACE_OPTIONS(),
    },
    {
      name: ADMIN_QUERY.COUNTRY,
      title: m['admin.visits.countryLabel'](),
      options: adminShareOptions(
        m['admin.visits.countryAny'](),
        adminShareIds(countries, country),
        adminCountry,
      ),
    },
    {
      name: ADMIN_QUERY.BROWSER,
      title: m['admin.visits.browserLabel'](),
      options: adminShareOptions(m['admin.visits.browserAny'](), ADMIN_BROWSER_IDS, (id) =>
        adminLabel(ADMIN_BROWSER_LABELS, id),
      ),
    },
    {
      name: ADMIN_QUERY.SYSTEM,
      title: m['admin.visits.systemLabel'](),
      options: adminShareOptions(m['admin.visits.systemAny'](), ADMIN_SYSTEM_IDS, (id) =>
        adminLabel(ADMIN_SYSTEM_LABELS, id),
      ),
    },
    {
      name: ADMIN_QUERY.DEVICE,
      title: m['admin.visits.deviceLabel'](),
      options: adminShareOptions(m['admin.visits.deviceAny'](), ADMIN_DEVICE_IDS, (id) =>
        adminLabel(ADMIN_DEVICE_LABELS, id),
      ),
    },
  ]

  return (
    <div className="grid gap-3">
      <div role="group" aria-label={m['admin.visits.filtersLabel']()} className={SHELL_TOOLBAR_CLASS}>
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={m['admin.visits.searchLabel']()}
          placeholder={m['admin.visits.searchPlaceholder']()}
          className={SEARCH_TOOLBAR_CLASS}
        />
        <AdminFilterMenu label={m['admin.filters.label']()} list={rows} sections={sections} />
        {network ? (
          <Button
            variant="outline"
            size="sm"
            aria-label={m['admin.visits.networkClear']()}
            onClick={() => rows.setFilter(ADMIN_QUERY.NETWORK, '')}
          >
            {m['admin.visits.networkChip']({ address: network })}
            <X aria-hidden />
          </Button>
        ) : null}
      </div>
      <DataTable
        items={list.data?.data.map(adminVisitItem)}
        columns={ADMIN_VISIT_COLUMNS()}
        itemKey={(row) => row.id}
        isLoading={list.isPending}
        isError={list.isError}
        onRetry={() => void list.refetch()}
        rowHref={(row) => fillPath(ADMIN_APP_PATHS.VISIT, { id: row.id })}
        rowLabel={(row) => row.page}
        empty={adminEmpty(
          rows.narrowed || time.chosen,
          {
            icon: Footprints,
            title: m['admin.visits.emptyTitle'](),
            description: m['admin.visits.emptyDescription'](),
          },
          {
            icon: MagnifyingGlass,
            title: m['admin.visits.noMatchTitle'](),
            description: m['admin.visits.noMatchDescription'](),
          },
        )}
      />
      <AdminPager
        list={rows}
        total={list.data?.total}
        failed={list.isError && !list.data}
        noun={m['admin.visits.noun']()}
      />
    </div>
  )
}
