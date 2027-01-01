import { AdminFilterMenu } from '@/components/admin-filter-menu'
import { AdminPager } from '@/components/admin-pager'
import { ADMIN_SLOW_POLL_MS } from '@/constants/admin'
import { adminWaitingColumns } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE } from '@/constants/admin-data'
import { ADMIN_WAITING_FILTER_SECTIONS } from '@/constants/admin-filters'
import { ADMIN_WAITING_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { adminSystemMailsWaitingRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminWaitingItem } from '@/lib/admin-rows'
import type { AdminQuery } from '@/types/types/admin-data'
import { CalendarDots, MagnifyingGlass, X } from '@phosphor-icons/react'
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

export function AdminSystemMailWaiting() {
  const rows = useAdminList(ADMIN_WAITING_FILTERS)
  const workspace = rows.filterOf(ADMIN_QUERY.WORKSPACE)
  const query: AdminQuery = {
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.STATUS]: rows.filterOf(ADMIN_QUERY.STATUS),
    [ADMIN_QUERY.WORKSPACE]: workspace,
    ...rows.window,
  }
  const letters = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.SYSTEM_MAILS_WAITING, query],
    queryFn: () => adminDataOf(adminSystemMailsWaitingRead(query)),
    placeholderData: keepPreviousData,
    refetchInterval: ADMIN_SLOW_POLL_MS,
  })

  return (
    <div className="grid gap-3">
      <div
        role="group"
        aria-label={m['admin.systemMails.scheduledToolbarLabel']()}
        className={SHELL_TOOLBAR_CLASS}
      >
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={m['admin.systemMails.scheduledSearchLabel']()}
          placeholder={m['admin.systemMails.scheduledSearchPlaceholder']()}
          className={SEARCH_TOOLBAR_CLASS}
        />
        <AdminFilterMenu
          label={m['admin.filters.label']()}
          list={rows}
          sections={ADMIN_WAITING_FILTER_SECTIONS()}
        />
        {workspace ? (
          <Button
            variant="outline"
            size="sm"
            aria-label={m['admin.emails.workspaceClear']()}
            onClick={() => rows.setFilter(ADMIN_QUERY.WORKSPACE, '')}
          >
            {m['admin.emails.workspaceChip']({ id: workspace })}
            <X aria-hidden />
          </Button>
        ) : null}
      </div>
      <DataTable
        items={letters.data?.data.map(adminWaitingItem)}
        columns={adminWaitingColumns(false)}
        itemKey={(row) => row.id}
        isLoading={letters.isPending}
        isError={letters.isError}
        onRetry={() => void letters.refetch()}
        rowHref={(row) =>
          row.closed ? undefined : fillPath(ADMIN_APP_PATHS.WORKSPACE, { id: row.workspaceId })
        }
        rowLabel={(row) => row.workspace}
        empty={adminEmpty(
          rows.narrowed,
          {
            icon: CalendarDots,
            title: m['admin.systemMails.scheduledEmptyTitle'](),
            description: m['admin.systemMails.scheduledEmptyDescription'](),
          },
          {
            icon: MagnifyingGlass,
            title: m['admin.systemMails.scheduledNoMatchTitle'](),
            description: m['admin.emails.noMatchDescription'](),
          },
        )}
      />
      <AdminPager
        list={rows}
        total={letters.data?.total}
        failed={letters.isError && !letters.data}
        noun={m['admin.systemMails.scheduledNoun']()}
      />
    </div>
  )
}
