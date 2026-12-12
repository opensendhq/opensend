import { AdminTimeFilter } from '@/components/admin-time-filter'
import { AdminVisitsList } from '@/components/admin-visits-list'
import { AdminVisitsOverview } from '@/components/admin-visits-overview'
import { ADMIN_SLOW_POLL_MS } from '@/constants/admin'
import {
  ADMIN_QUERY_KEYS,
  ADMIN_QUERY_SCOPE,
  ADMIN_TIME_KINDS,
  ADMIN_TIME_NAMES,
  ADMIN_VISITS_TABS,
} from '@/constants/admin-data'
import { ADMIN_VISITS_TAB_ITEMS } from '@/constants/admin-tabs'
import { useAdminTab } from '@/hooks/use-admin-tab'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminVisitsSummaryRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminVisits() {
  const time = useAdminTime(ADMIN_TIME_KINDS.PERIOD)
  const tabs = useAdminTab(
    valuesOf(ADMIN_VISITS_TABS),
    ADMIN_VISITS_TABS.OVERVIEW,
    valuesOf(ADMIN_TIME_NAMES),
  )
  const summary = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.VISITS_SUMMARY, time.query],
    queryFn: () => adminDataOf(adminVisitsSummaryRead(time.query)),
    placeholderData: keepPreviousData,
    refetchInterval: ADMIN_SLOW_POLL_MS,
  })

  return (
    <ShellPage
      title={m['admin.visits.title']()}
      description={m['admin.visits.description']()}
      contentLabel={m['admin.visits.content']()}
      actions={
        <AdminTimeFilter label={m['admin.time.label']()} time={time} kind={ADMIN_TIME_KINDS.PERIOD} />
      }
      tabs={
        <PageTabs
          aria-label={m['admin.visits.tabsLabel']()}
          value={tabs.tab}
          onValueChange={tabs.setTab}
          items={ADMIN_VISITS_TAB_ITEMS}
        />
      }
    >
      {tabs.tab === ADMIN_VISITS_TABS.LIST ? (
        <AdminVisitsList
          time={time}
          countries={(summary.data?.countries ?? []).map((entry) => entry.id)}
        />
      ) : (
        <AdminVisitsOverview
          data={summary.data}
          loading={summary.isPending}
          failure={summary.isError && !summary.data ? adminReachText(summary.error) : ''}
          onRetry={() => void summary.refetch()}
        />
      )}
    </ShellPage>
  )
}
