import { AdminFilterMenu } from '@/components/admin-filter-menu'
import { AdminPager } from '@/components/admin-pager'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_POLL_MS, ADMIN_SLOW_POLL_MS } from '@/constants/admin'
import { adminSystemMailColumns } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import {
  ADMIN_HAPPENED_FILTER_SECTIONS,
  ADMIN_SYSTEM_MAIL_FILTER_SECTIONS,
} from '@/constants/admin-filters'
import { ADMIN_SYSTEM_MAIL_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminSystemMailsRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminSystemMailItem } from '@/lib/admin-rows'
import type { AdminSystemMailListProps } from '@/types/interfaces/admin-data'
import type { AdminQuery } from '@/types/types/admin-data'
import { EnvelopeOpen, MagnifyingGlass, X } from '@phosphor-icons/react'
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

export function AdminSystemMailList({ recipient, workspaceId, letter }: AdminSystemMailListProps) {
  const rows = useAdminList(ADMIN_SYSTEM_MAIL_FILTERS)
  const time = useAdminTime(ADMIN_TIME_KINDS.SPAN)
  const scoped = Boolean(recipient || workspaceId)
  const chosenRecipient = recipient ? '' : rows.filterOf(ADMIN_QUERY.RECIPIENT)
  const chosenWorkspace = workspaceId ? '' : rows.filterOf(ADMIN_QUERY.WORKSPACE)
  const query: AdminQuery = {
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.LETTER]: letter || rows.filterOf(ADMIN_QUERY.LETTER),
    [ADMIN_QUERY.HAPPENED]: rows.filterOf(ADMIN_QUERY.HAPPENED),
    [ADMIN_QUERY.RECIPIENT]: recipient || chosenRecipient,
    [ADMIN_QUERY.WORKSPACE]: workspaceId || chosenWorkspace,
    ...time.query,
    ...rows.window,
  }
  const mails = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.SYSTEM_MAILS, query],
    queryFn: () => adminDataOf(adminSystemMailsRead(query)),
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
          sections={
            letter ? ADMIN_HAPPENED_FILTER_SECTIONS() : ADMIN_SYSTEM_MAIL_FILTER_SECTIONS()
          }
        />
        {chosenRecipient ? (
          <Button
            variant="outline"
            size="sm"
            aria-label={m['admin.systemMails.recipientClear']()}
            onClick={() => rows.setFilter(ADMIN_QUERY.RECIPIENT, '')}
          >
            {m['admin.systemMails.recipientChip']({ address: chosenRecipient })}
            <X aria-hidden />
          </Button>
        ) : null}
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
        items={mails.data?.data.map(adminSystemMailItem)}
        columns={adminSystemMailColumns(Boolean(letter))}
        itemKey={(row) => row.id}
        isLoading={mails.isPending}
        isError={mails.isError}
        onRetry={() => void mails.refetch()}
        rowHref={(row) => fillPath(ADMIN_APP_PATHS.SYSTEM_MAIL, { id: row.id })}
        rowLabel={(row) => row.subject}
        empty={adminEmpty(
          rows.narrowed || time.chosen,
          {
            icon: EnvelopeOpen,
            title: m['admin.systemMails.emptyTitle'](),
            description: m['admin.systemMails.emptyDescription'](),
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
        total={mails.data?.total}
        failed={mails.isError && !mails.data}
        noun={m['admin.emails.noun']()}
      />
    </div>
  )
}
