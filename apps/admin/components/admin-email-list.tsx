import { AdminFilterMenu } from '@/components/admin-filter-menu'
import { AdminPager } from '@/components/admin-pager'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_POLL_MS, ADMIN_SLOW_POLL_MS } from '@/constants/admin'
import { adminEmailColumns } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import { ADMIN_EMAIL_FILTER_SECTIONS } from '@/constants/admin-filters'
import { ADMIN_EMAIL_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminEmailsRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminEmailItem } from '@/lib/admin-rows'
import type { AdminEmailListProps } from '@/types/interfaces/admin-data'
import type { AdminQuery } from '@/types/types/admin-data'
import { EnvelopeSimple, MagnifyingGlass, X } from '@phosphor-icons/react'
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

export function AdminEmailList({ workspaceId }: AdminEmailListProps) {
  const rows = useAdminList(ADMIN_EMAIL_FILTERS)
  const time = useAdminTime(ADMIN_TIME_KINDS.SPAN)
  const scoped = Boolean(workspaceId)
  const chosenWorkspace = scoped ? '' : rows.filterOf(ADMIN_QUERY.WORKSPACE)
  const query: AdminQuery = {
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.STATUS]: rows.filterOf(ADMIN_QUERY.STATUS),
    [ADMIN_QUERY.MODE]: rows.filterOf(ADMIN_QUERY.MODE),
    [ADMIN_QUERY.ORIGIN]: rows.filterOf(ADMIN_QUERY.ORIGIN),
    [ADMIN_QUERY.WORKSPACE]: workspaceId || chosenWorkspace,
    ...time.query,
    ...rows.window,
  }
  const emails = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.EMAILS, query],
    queryFn: () => adminDataOf(adminEmailsRead(query)),
    placeholderData: keepPreviousData,
    refetchInterval: scoped ? ADMIN_POLL_MS : ADMIN_SLOW_POLL_MS,
  })

  return (
    <div className="grid gap-3">
      <div role="group" aria-label={m['admin.emails.toolbarLabel']()} className={SHELL_TOOLBAR_CLASS}>
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={m['admin.emails.searchLabel']()}
          placeholder={m['admin.emails.searchPlaceholder']()}
          className={SEARCH_TOOLBAR_CLASS}
        />
        <AdminFilterMenu
          label={m['admin.filters.label']()}
          list={rows}
          sections={ADMIN_EMAIL_FILTER_SECTIONS()}
        />
        {chosenWorkspace ? (
          <Button
            variant="outline"
            size="sm"
            aria-label={m['admin.emails.workspaceClear']()}
            onClick={() => rows.setFilter(ADMIN_QUERY.WORKSPACE, '')}
          >
            {m['admin.emails.workspaceChip']({ id: chosenWorkspace })}
            <X aria-hidden />
          </Button>
        ) : null}
        <AdminTimeFilter
          toolbar
          label={m['admin.time.sent']()}
          time={time}
          kind={ADMIN_TIME_KINDS.SPAN}
        />
      </div>
      <DataTable
        items={emails.data?.data.map(adminEmailItem)}
        columns={adminEmailColumns(scoped)}
        itemKey={(row) => row.id}
        isLoading={emails.isPending}
        isError={emails.isError}
        onRetry={() => void emails.refetch()}
        rowHref={(row) => fillPath(ADMIN_APP_PATHS.SEND, { id: row.id })}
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
        failed={emails.isError && !emails.data}
        noun={m['admin.emails.noun']()}
      />
    </div>
  )
}
