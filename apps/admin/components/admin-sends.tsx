import { AdminEmailList } from '@/components/admin-email-list'
import { AdminSendsOverview } from '@/components/admin-sends-overview'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_SLOW_POLL_MS } from '@/constants/admin'
import {
  ADMIN_QUERY_KEYS,
  ADMIN_QUERY_SCOPE,
  ADMIN_SENDS_TABS,
  ADMIN_TIME_KINDS,
  ADMIN_TIME_NAMES,
} from '@/constants/admin-data'
import { ADMIN_SENDS_TAB_ITEMS } from '@/constants/admin-tabs'
import { useAdminTab } from '@/hooks/use-admin-tab'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminEmailsSummaryRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminSends() {
  const time = useAdminTime(ADMIN_TIME_KINDS.PERIOD)
  const tabs = useAdminTab(
    valuesOf(ADMIN_SENDS_TABS),
    ADMIN_SENDS_TABS.OVERVIEW,
    valuesOf(ADMIN_TIME_NAMES),
  )
  const summed = tabs.tab === ADMIN_SENDS_TABS.OVERVIEW
  const summary = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.EMAILS_SUMMARY, time.query],
    queryFn: () => adminDataOf(adminEmailsSummaryRead(time.query)),
    enabled: summed,
    placeholderData: keepPreviousData,
    refetchInterval: ADMIN_SLOW_POLL_MS,
  })

  return (
    <ShellPage
      title={m['admin.sends.title']()}
      description={m['admin.sends.description']()}
      contentLabel={m['admin.sends.content']()}
      actions={
        summed ? (
          <AdminTimeFilter
            label={m['admin.time.label']()}
            time={time}
            kind={ADMIN_TIME_KINDS.PERIOD}
          />
        ) : null
      }
      tabs={
        <PageTabs
          aria-label={m['admin.sends.tabsLabel']()}
          value={tabs.tab}
          onValueChange={tabs.setTab}
          items={ADMIN_SENDS_TAB_ITEMS}
        />
      }
    >
      {summed ? (
        <AdminSendsOverview
          summary={summary.data}
          loading={summary.isPending}
          failure={summary.isError && !summary.data ? adminReachText(summary.error) : ''}
          onRetry={() => void summary.refetch()}
        />
      ) : (
        <AdminEmailList />
      )}
    </ShellPage>
  )
}
