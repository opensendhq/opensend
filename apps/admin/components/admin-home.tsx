import { AdminDayChart } from '@/components/admin-day-chart'
import { AdminFigures } from '@/components/admin-figures'
import { AdminLoadFailed } from '@/components/admin-load-failed'
import { AdminSharePanel } from '@/components/admin-share-panel'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_SLOW_POLL_MS } from '@/constants/admin'
import { ADMIN_SENDER_COLUMNS } from '@/constants/admin-columns'
import {
  ADMIN_PANELS_CLASS,
  ADMIN_QUERY_KEYS,
  ADMIN_QUERY_SCOPE,
  ADMIN_TIGHT_STACK_CLASS,
  ADMIN_TILES_CLASS,
  ADMIN_TIME_KINDS,
  ADMIN_UNEVEN_PANELS_CLASS,
} from '@/constants/admin-data'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminOverviewRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminOverviewFigures } from '@/lib/admin-figures'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { adminPlanLabel, adminSenderItem } from '@/lib/admin-rows'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { Panel } from '@repo/ui/components/overview/panel'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminHome() {
  const time = useAdminTime(ADMIN_TIME_KINDS.PERIOD)
  const overview = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.OVERVIEW, time.query],
    queryFn: () => adminDataOf(adminOverviewRead(time.query)),
    placeholderData: keepPreviousData,
    refetchInterval: ADMIN_SLOW_POLL_MS,
  })
  const data = overview.data
  const days = data?.days ?? []
  const named = new Set(
    (data?.senders ?? []).flatMap((sender) => (sender.name === null ? [] : [sender.workspaceId])),
  )

  return (
    <ShellPage
      title={m['admin.home.title']()}
      description={m['admin.home.description']()}
      contentLabel={m['admin.home.content']()}
      actions={
        <AdminTimeFilter label={m['admin.time.label']()} time={time} kind={ADMIN_TIME_KINDS.PERIOD} />
      }
    >
      {overview.isError && !overview.data ? (
        <AdminLoadFailed
          message={adminReachText(overview.error)}
          onRetry={() => void overview.refetch()}
        />
      ) : (
        <div className={ADMIN_TIGHT_STACK_CLASS}>
          <AdminFigures
            figures={adminOverviewFigures(data)}
            loading={overview.isPending}
            className={ADMIN_TILES_CLASS}
          />
          <div className={ADMIN_PANELS_CLASS}>
            <AdminDayChart
              title={m['admin.home.peopleChart']()}
              hint={m['admin.home.peopleChartHint']()}
              days={days.map((entry) => ({ day: entry.day, value: entry.people }))}
            />
            <AdminDayChart
              title={m['admin.home.workspacesChart']()}
              hint={m['admin.home.workspacesChartHint']()}
              days={days.map((entry) => ({ day: entry.day, value: entry.workspaces }))}
            />
            <AdminDayChart
              title={m['admin.home.sentChart']()}
              hint={m['admin.home.sentChartHint']()}
              days={days.map((entry) => ({ day: entry.day, value: entry.sent }))}
            />
            <AdminDayChart
              title={m['admin.home.visitsChart']()}
              hint={m['admin.home.visitsChartHint']()}
              days={days.map((entry) => ({ day: entry.day, value: entry.visits }))}
            />
          </div>
          <div className={ADMIN_UNEVEN_PANELS_CLASS}>
            <AdminSharePanel
              title={m['admin.home.plans']()}
              hint={m['admin.home.plansHint']()}
              rows={data?.plans ?? []}
              labelOf={adminPlanLabel}
              loading={overview.isPending}
            />
            <Panel title={m['admin.home.senders']()} hint={m['admin.home.sendersHint']()}>
              <DataTable
                items={data?.senders.map(adminSenderItem)}
                columns={ADMIN_SENDER_COLUMNS()}
                itemKey={(row) => row.id}
                isLoading={overview.isPending}
                rowHref={(row) =>
                  named.has(row.id) ? fillPath(ADMIN_APP_PATHS.WORKSPACE, { id: row.id }) : undefined
                }
                rowLabel={(row) => row.name}
                empty={{ title: m['admin.home.sendersEmpty']() }}
              />
            </Panel>
          </div>
        </div>
      )}
    </ShellPage>
  )
}
