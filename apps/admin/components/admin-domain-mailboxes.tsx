import { AdminPager } from '@/components/admin-pager'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_MAILBOX_COLUMNS } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import { ADMIN_MAILBOX_SPAM_OPTIONS } from '@/constants/admin-filters'
import { ADMIN_MAILBOX_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminMailboxesRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminFilterKept, adminFilterShown } from '@/lib/admin-filter'
import { adminMailboxItem } from '@/lib/admin-rows'
import type { AdminDomainListProps } from '@/types/interfaces/admin-data'
import type { AdminQuery } from '@/types/types/admin-data'
import { MagnifyingGlass, Tray } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { fillPath } from '@repo/api/constants/paths'
import { DashboardFilterSelect } from '@repo/app/components/dashboard/dashboard-filter-select'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { SearchField } from '@repo/ui/components/search-field'
import { SHELL_TOOLBAR_CLASS } from '@repo/ui/constants/shell'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminDomainMailboxes({ domainId }: AdminDomainListProps) {
  const rows = useAdminList(ADMIN_MAILBOX_FILTERS)
  const time = useAdminTime(ADMIN_TIME_KINDS.SPAN)
  const query: AdminQuery = {
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.SPAM]: rows.filterOf(ADMIN_QUERY.SPAM),
    ...time.query,
    ...rows.window,
  }
  const mailboxes = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.DOMAIN_MAILBOXES, domainId, query],
    queryFn: () => adminDataOf(adminMailboxesRead(domainId, query)),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="grid gap-3">
      <div className={SHELL_TOOLBAR_CLASS}>
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={m['admin.mailboxes.searchLabel']()}
          placeholder={m['admin.mailboxes.searchPlaceholder']()}
          className={SEARCH_TOOLBAR_CLASS}
        />
        <DashboardFilterSelect
          label={m['admin.mailboxes.spamLabel']()}
          value={adminFilterShown(rows.filterOf(ADMIN_QUERY.SPAM))}
          onValueChange={(value) => rows.setFilter(ADMIN_QUERY.SPAM, adminFilterKept(value))}
          options={ADMIN_MAILBOX_SPAM_OPTIONS()}
        />
        <AdminTimeFilter
          toolbar
          label={m['admin.time.received']()}
          time={time}
          kind={ADMIN_TIME_KINDS.SPAN}
        />
      </div>
      <DataTable
        items={mailboxes.data?.data.map(adminMailboxItem)}
        columns={ADMIN_MAILBOX_COLUMNS()}
        itemKey={(row) => row.id}
        isLoading={mailboxes.isPending}
        isError={mailboxes.isError}
        onRetry={() => void mailboxes.refetch()}
        rowHref={(row) => fillPath(ADMIN_APP_PATHS.MAILBOX, { id: domainId, address: row.address })}
        rowLabel={(row) => row.address}
        empty={adminEmpty(
          rows.narrowed || time.chosen,
          {
            icon: Tray,
            title: m['admin.mailboxes.emptyTitle'](),
            description: m['admin.mailboxes.emptyDescription'](),
          },
          {
            icon: MagnifyingGlass,
            title: m['admin.mailboxes.noMatchTitle'](),
            description: m['admin.mailboxes.noMatchDescription'](),
          },
        )}
      />
      <AdminPager
        list={rows}
        total={mailboxes.data?.total}
        failed={mailboxes.isError}
        noun={m['admin.mailboxes.noun']()}
      />
    </div>
  )
}
