import { AdminFilterMenu } from '@/components/admin-filter-menu'
import { AdminPager } from '@/components/admin-pager'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_SLOW_POLL_MS } from '@/constants/admin'
import { ADMIN_SYSTEM_MAIL_FEED_COLUMNS } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import { ADMIN_HAPPENED_FILTER_SECTIONS } from '@/constants/admin-filters'
import { ADMIN_SYSTEM_MAIL_EVENT_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminSystemMailEventsRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminSystemMailFeedItem } from '@/lib/admin-rows'
import type { AdminQuery } from '@/types/types/admin-data'
import { ClockCounterClockwise, MagnifyingGlass } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { SearchField } from '@repo/ui/components/search-field'
import { SHELL_TOOLBAR_CLASS } from '@repo/ui/constants/shell'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminSystemMailFeed() {
  const rows = useAdminList(ADMIN_SYSTEM_MAIL_EVENT_FILTERS)
  const time = useAdminTime(ADMIN_TIME_KINDS.SPAN)
  const query: AdminQuery = {
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.HAPPENED]: rows.filterOf(ADMIN_QUERY.HAPPENED),
    ...time.query,
    ...rows.window,
  }
  const events = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.SYSTEM_MAIL_EVENTS, query],
    queryFn: () => adminDataOf(adminSystemMailEventsRead(query)),
    placeholderData: keepPreviousData,
    refetchInterval: ADMIN_SLOW_POLL_MS,
  })

  return (
    <div className="grid gap-3">
      <div
        role="group"
        aria-label={m['admin.systemMails.eventsToolbarLabel']()}
        className={SHELL_TOOLBAR_CLASS}
      >
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={m['admin.systemMails.eventsSearchLabel']()}
          placeholder={m['admin.systemMails.eventsSearchPlaceholder']()}
          className={SEARCH_TOOLBAR_CLASS}
        />
        <AdminFilterMenu
          label={m['admin.filters.label']()}
          list={rows}
          sections={ADMIN_HAPPENED_FILTER_SECTIONS()}
        />
        <AdminTimeFilter
          toolbar
          label={m['admin.time.label']()}
          time={time}
          kind={ADMIN_TIME_KINDS.SPAN}
        />
      </div>
      <DataTable
        items={events.data?.data.map(adminSystemMailFeedItem)}
        columns={ADMIN_SYSTEM_MAIL_FEED_COLUMNS()}
        itemKey={(row) => row.id}
        isLoading={events.isPending}
        isError={events.isError}
        onRetry={() => void events.refetch()}
        rowHref={(row) => fillPath(ADMIN_APP_PATHS.SYSTEM_MAIL, { id: row.mailId })}
        rowLabel={(row) => row.event}
        empty={adminEmpty(
          rows.narrowed || time.chosen,
          {
            icon: ClockCounterClockwise,
            title: m['admin.send.eventsEmptyTitle'](),
            description: m['admin.systemMails.eventsEmptyDescription'](),
          },
          {
            icon: MagnifyingGlass,
            title: m['admin.systemMails.eventsNoMatchTitle'](),
            description: m['admin.emails.noMatchDescription'](),
          },
        )}
      />
      <AdminPager
        list={rows}
        total={events.data?.total}
        failed={events.isError && !events.data}
        noun={m['admin.systemMails.eventsNoun']()}
      />
    </div>
  )
}
