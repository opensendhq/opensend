import { AdminPager } from '@/components/admin-pager'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_EMAIL_COLUMNS } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import { ADMIN_EMAIL_STATUS_OPTIONS, ADMIN_MODE_OPTIONS } from '@/constants/admin-filters'
import { ADMIN_EMAIL_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminWorkspaceEmailsRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminFilterKept, adminFilterShown } from '@/lib/admin-filter'
import { adminEmailItem } from '@/lib/admin-rows'
import type { AdminWorkspaceEmailsProps } from '@/types/interfaces/admin-data'
import type { AdminQuery } from '@/types/types/admin-data'
import { EnvelopeSimple, MagnifyingGlass } from '@phosphor-icons/react'
import { ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { DashboardFilterSelect } from '@repo/app/components/dashboard/dashboard-filter-select'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { SearchField } from '@repo/ui/components/search-field'
import { SHELL_TOOLBAR_CLASS } from '@repo/ui/constants/shell'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminWorkspaceEmails({ workspaceId }: AdminWorkspaceEmailsProps) {
  const rows = useAdminList(ADMIN_EMAIL_FILTERS)
  const time = useAdminTime(ADMIN_TIME_KINDS.SPAN)
  const query: AdminQuery = {
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.STATUS]: rows.filterOf(ADMIN_QUERY.STATUS),
    [ADMIN_QUERY.MODE]: rows.filterOf(ADMIN_QUERY.MODE),
    ...time.query,
    ...rows.window,
  }
  const emails = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.WORKSPACE_EMAILS, workspaceId, query],
    queryFn: () => adminDataOf(adminWorkspaceEmailsRead(workspaceId, query)),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="grid gap-3">
      <div className={SHELL_TOOLBAR_CLASS}>
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={m['admin.emails.searchLabel']()}
          placeholder={m['admin.emails.searchPlaceholder']()}
          className={SEARCH_TOOLBAR_CLASS}
        />
        <DashboardFilterSelect
          label={m['admin.emails.statusLabel']()}
          value={adminFilterShown(rows.filterOf(ADMIN_QUERY.STATUS))}
          onValueChange={(value) => rows.setFilter(ADMIN_QUERY.STATUS, adminFilterKept(value))}
          options={ADMIN_EMAIL_STATUS_OPTIONS()}
        />
        <DashboardFilterSelect
          label={m['admin.emails.modeLabel']()}
          value={adminFilterShown(rows.filterOf(ADMIN_QUERY.MODE))}
          onValueChange={(value) => rows.setFilter(ADMIN_QUERY.MODE, adminFilterKept(value))}
          options={ADMIN_MODE_OPTIONS()}
        />
        <AdminTimeFilter
          toolbar
          label={m['admin.time.sent']()}
          time={time}
          kind={ADMIN_TIME_KINDS.SPAN}
        />
      </div>
      <DataTable
        items={emails.data?.data.map(adminEmailItem)}
        columns={ADMIN_EMAIL_COLUMNS()}
        itemKey={(row) => row.id}
        isLoading={emails.isPending}
        isError={emails.isError}
        onRetry={() => void emails.refetch()}
        rowLabel={(row) => row.subject}
        empty={adminEmpty(
          rows.narrowed || time.chosen,
          {
            icon: EnvelopeSimple,
            title: m['admin.emails.emptyTitle'](),
            description: m['admin.emails.emptyDescription'](),
          },
          {
            icon: MagnifyingGlass,
            title: m['admin.emails.noMatchTitle'](),
            description: m['admin.emails.noMatchDescription'](),
          },
        )}
      />
      <AdminPager
        list={rows}
        total={emails.data?.total}
        failed={emails.isError}
        noun={m['admin.emails.noun']()}
      />
    </div>
  )
}
