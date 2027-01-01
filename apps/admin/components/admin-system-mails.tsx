import { AdminLetters } from '@/components/admin-letters'
import { AdminSystemMailFeed } from '@/components/admin-system-mail-feed'
import { AdminSystemMailList } from '@/components/admin-system-mail-list'
import { AdminSystemMailWaiting } from '@/components/admin-system-mail-waiting'
import { AdminSystemMailsOverview } from '@/components/admin-system-mails-overview'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_SLOW_POLL_MS } from '@/constants/admin'
import {
  ADMIN_QUERY_KEYS,
  ADMIN_QUERY_SCOPE,
  ADMIN_SYSTEM_MAILS_SUMMED_TABS,
  ADMIN_SYSTEM_MAILS_TABS,
  ADMIN_TIME_KINDS,
  ADMIN_TIME_NAMES,
} from '@/constants/admin-data'
import { ADMIN_SYSTEM_MAILS_TAB_ITEMS } from '@/constants/admin-tabs'
import { useAdminTab } from '@/hooks/use-admin-tab'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminSystemMailsSummaryRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminReachText } from '@/lib/admin-out-of-reach'
import type { AdminSystemMailsPartProps } from '@/types/interfaces/admin-data'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminSystemMails() {
  const time = useAdminTime(ADMIN_TIME_KINDS.PERIOD)
  const tabs = useAdminTab(
    valuesOf(ADMIN_SYSTEM_MAILS_TABS),
    ADMIN_SYSTEM_MAILS_TABS.OVERVIEW,
    valuesOf(ADMIN_TIME_NAMES),
  )
  const summed = ADMIN_SYSTEM_MAILS_SUMMED_TABS.includes(tabs.tab)
  const summary = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.SYSTEM_MAILS_SUMMARY, time.query],
    queryFn: () => adminDataOf(adminSystemMailsSummaryRead(time.query)),
    enabled: summed,
    placeholderData: keepPreviousData,
    refetchInterval: ADMIN_SLOW_POLL_MS,
  })
  const part: AdminSystemMailsPartProps = {
    summary: summary.data,
    loading: summary.isPending,
    failure: summary.isError && !summary.data ? adminReachText(summary.error) : '',
    onRetry: () => void summary.refetch(),
  }

  return (
    <ShellPage
      title={m['admin.nav.systemMails']()}
      description={m['admin.systemMails.description']()}
      contentLabel={m['admin.systemMails.content']()}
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
          aria-label={m['admin.systemMails.tabsLabel']()}
          value={tabs.tab}
          onValueChange={tabs.setTab}
          items={ADMIN_SYSTEM_MAILS_TAB_ITEMS}
        />
      }
    >
      {tabs.tab === ADMIN_SYSTEM_MAILS_TABS.OVERVIEW ? (
        <AdminSystemMailsOverview {...part} time={time.value} />
      ) : null}
      {tabs.tab === ADMIN_SYSTEM_MAILS_TABS.EMAILS ? <AdminSystemMailList /> : null}
      {tabs.tab === ADMIN_SYSTEM_MAILS_TABS.EVENTS ? <AdminSystemMailFeed /> : null}
      {tabs.tab === ADMIN_SYSTEM_MAILS_TABS.LETTERS ? <AdminLetters {...part} /> : null}
      {tabs.tab === ADMIN_SYSTEM_MAILS_TABS.SCHEDULED ? <AdminSystemMailWaiting /> : null}
    </ShellPage>
  )
}
