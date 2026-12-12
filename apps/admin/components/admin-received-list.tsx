import { AdminPager } from '@/components/admin-pager'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_RECEIVED_COLUMNS } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import { ADMIN_FILES_OPTIONS, ADMIN_RECEIVED_SPAM_OPTIONS } from '@/constants/admin-filters'
import { ADMIN_RECEIVED_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminReceivedRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminFilterKept, adminFilterShown } from '@/lib/admin-filter'
import { adminReceivedItem } from '@/lib/admin-rows'
import type { AdminReceivedListProps } from '@/types/interfaces/admin-data'
import type { AdminQuery } from '@/types/types/admin-data'
import { EnvelopeOpen, MagnifyingGlass } from '@phosphor-icons/react'
import { ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { DashboardFilterSelect } from '@repo/app/components/dashboard/dashboard-filter-select'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { SearchField } from '@repo/ui/components/search-field'
import { SHELL_TOOLBAR_CLASS } from '@repo/ui/constants/shell'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminReceivedList({ domainId, mailbox = '' }: AdminReceivedListProps) {
  const rows = useAdminList(ADMIN_RECEIVED_FILTERS)
  const time = useAdminTime(ADMIN_TIME_KINDS.SPAN)
  const query: AdminQuery = {
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.MAILBOX]: mailbox,
    [ADMIN_QUERY.SPAM]: rows.filterOf(ADMIN_QUERY.SPAM),
    [ADMIN_QUERY.FILES]: rows.filterOf(ADMIN_QUERY.FILES),
    ...time.query,
    ...rows.window,
  }
  const received = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.DOMAIN_RECEIVED, domainId, query],
    queryFn: () => adminDataOf(adminReceivedRead(domainId, query)),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="grid gap-3">
      <div className={SHELL_TOOLBAR_CLASS}>
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={m['admin.received.searchLabel']()}
          placeholder={m['admin.received.searchPlaceholder']()}
          className={SEARCH_TOOLBAR_CLASS}
        />
        <DashboardFilterSelect
          label={m['admin.received.spamLabel']()}
          value={adminFilterShown(rows.filterOf(ADMIN_QUERY.SPAM))}
          onValueChange={(value) => rows.setFilter(ADMIN_QUERY.SPAM, adminFilterKept(value))}
          options={ADMIN_RECEIVED_SPAM_OPTIONS()}
        />
        <DashboardFilterSelect
          label={m['admin.received.filesLabel']()}
          value={adminFilterShown(rows.filterOf(ADMIN_QUERY.FILES))}
          onValueChange={(value) => rows.setFilter(ADMIN_QUERY.FILES, adminFilterKept(value))}
          options={ADMIN_FILES_OPTIONS()}
        />
        <AdminTimeFilter
          toolbar
          label={m['admin.time.received']()}
          time={time}
          kind={ADMIN_TIME_KINDS.SPAN}
        />
      </div>
      <DataTable
        items={received.data?.data.map(adminReceivedItem)}
        columns={ADMIN_RECEIVED_COLUMNS()}
        itemKey={(row) => row.id}
        isLoading={received.isPending}
        isError={received.isError}
        onRetry={() => void received.refetch()}
        rowLabel={(row) => row.subject}
        empty={adminEmpty(
          rows.narrowed || time.chosen,
          {
            icon: EnvelopeOpen,
            title: m['admin.received.emptyTitle'](),
            description: m['admin.received.emptyDescription'](),
          },
          {
            icon: MagnifyingGlass,
            title: m['admin.received.noMatchTitle'](),
            description: m['admin.received.noMatchDescription'](),
          },
        )}
      />
      <AdminPager
        list={rows}
        total={received.data?.total}
        failed={received.isError}
        noun={m['admin.received.noun']()}
      />
    </div>
  )
}
