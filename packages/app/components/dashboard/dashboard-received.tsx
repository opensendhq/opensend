import {
  DASHBOARD_RECEIVED_DESCRIPTION,
  DASHBOARD_RECEIVED_SEARCH_LABEL,
  DASHBOARD_RECEIVED_SEARCH_PLACEHOLDER,
  DASHBOARD_RECEIVED_REMOVE_ACTION,
  DASHBOARD_RECEIVED_REMOVE_DESCRIPTION,
  DASHBOARD_RECEIVED_REMOVE_TITLE,
} from '@/constants/dashboard-mail-copy'
import {
  DASHBOARD_EMAIL_RANGE,
  DASHBOARD_EMAIL_TIME,
  DASHBOARD_LIST_LIMIT,
} from '@/constants/dashboard-list-windows'
import { DASHBOARD_RECEIVED_COLUMNS, DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DashboardEmailKindFilter } from '@/components/dashboard/dashboard-email-kind-filter'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { useDashboardReceivedRemove } from '@/hooks/use-dashboard-received-remove'
import {
  DASHBOARD_FILTER_ALL,
  dashboardEmpty,
  dashboardNothingArrives,
} from '@/constants/dashboard-lists'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { TimeRangeFilter } from '@repo/ui/components/analytics/time-range-filter'
import { DASHBOARD_RECEIVED_DOMAIN_ALL } from '@/constants/dashboard-email-lists'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import type { DashboardReceivedRow } from '@/types/interfaces/dashboard'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { TIME_RANGE_LABELS } from '@repo/ui/constants/time-range'
import { inboxDomainsOf, inboxesNeverArrive } from '@/lib/dashboard-inbox-address'
import { useDashboardServerWay } from '@/hooks/use-dashboard-server-way'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { receivedRowOf } from '@/lib/dashboard-received-rows'
import { useDashboardTime } from '@/hooks/use-dashboard-time'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { dashboardWindowOf } from '@/lib/dashboard-filters'
import { DataTable } from '@repo/ui/components/data-table'
import { m } from '@repo/messages/paraglide/messages'
import { Trash } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'

export function DashboardReceived() {
  const receivedColumns = useMemo(() => DASHBOARD_RECEIVED_COLUMNS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const rows = useDashboardList()
  const [time, setTime] = useDashboardTime(DASHBOARD_EMAIL_TIME)
  const [domain, setDomain] = useDashboardFilter(DASHBOARD_LIST_PARAMS.DOMAIN, DASHBOARD_FILTER_ALL)
  const domains = useQuery(api.domains.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }))
  const exporter = useDashboardExport(DASHBOARD_SCREENS.RECEIVED, (window) =>
    queryClient.query(
      api.inbound.list.queryOptions({
        q: rows.search,
        domain: domain === DASHBOARD_FILTER_ALL ? undefined : domain,
        ...dashboardWindowOf(time),
        limit: window.limit,
        offset: window.offset,
      }),
    ),
  )
  const list = useQuery(
    api.inbound.list.queryOptions(
      {
        q: rows.search,
        domain: domain === DASHBOARD_FILTER_ALL ? undefined : domain,
        ...dashboardWindowOf(time),
        ...rows.window,
      },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.STEADY },
    ),
  )
  const [removing, setRemoving] = useState<DashboardReceivedRow | null>(null)
  const remove = useDashboardReceivedRemove({ onDone: () => setRemoving(null) })
  const narrowed =
    Boolean(rows.search) || domain !== DASHBOARD_FILTER_ALL || time.range !== DASHBOARD_EMAIL_RANGE
  const way = useDashboardServerWay()
  const listed = inboxDomainsOf(domains.data?.data, Boolean(way?.receiver))

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.RECEIVED]?.()}
      description={DASHBOARD_RECEIVED_DESCRIPTION()}
      contentLabel={m['dashboard.received.results']()}
      actions={<DashboardExportMenu exporter={exporter} />}
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={DASHBOARD_RECEIVED_SEARCH_LABEL()}
            placeholder={DASHBOARD_RECEIVED_SEARCH_PLACEHOLDER()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardEmailKindFilter value={DASHBOARD_SCREENS.RECEIVED} />
          <DashboardFilterSelect
            label={m['dashboard.received.domain']()}
            value={domain}
            onValueChange={setDomain}
            options={[
              DASHBOARD_RECEIVED_DOMAIN_ALL(),
              ...(domains.data?.data ?? []).map((entry) => ({
                value: entry.name,
                label: entry.name,
                description: '',
              })),
            ]}
          />
          <TimeRangeFilter
            label={m['dashboard.received.dates']()}
            text={TIME_RANGE_LABELS()[time.range]}
            value={time}
            onChange={setTime}
            defaultRange={DASHBOARD_EMAIL_RANGE}
          />
        </>
      }
    >
      <div className="grid gap-3" data-demo="received-list">
        <DataTable
          items={list.data?.data.map(receivedRowOf)}
          columns={[
            ...receivedColumns,
            dashboardActionsColumn<DashboardReceivedRow>((row) => (
              <DashboardRowMenu
                label={m['dashboard.received.actionsFor']({ subject: row.subject })}
                actions={[
                  {
                    id: 'delete',
                    label: DASHBOARD_RECEIVED_REMOVE_ACTION(),
                    icon: Trash,
                    destructive: true,
                    onSelect: () => setRemoving(row),
                  },
                ]}
              />
            )),
          ]}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          rowHref={(row) => dashboardPath(DASHBOARD_SCREENS.RECEIVED_EMAIL, row.id)}
          rowLabel={(row) => row.subject}
          empty={
            way && !narrowed && inboxesNeverArrive(listed, way)
              ? dashboardNothingArrives(way.name)
              : dashboardEmpty(DASHBOARD_SCREENS.RECEIVED, narrowed)
          }
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.received.emails']()}
        />
      </div>
      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={DASHBOARD_RECEIVED_REMOVE_TITLE()}
        description={DASHBOARD_RECEIVED_REMOVE_DESCRIPTION()}
        actionLabel={DASHBOARD_RECEIVED_REMOVE_ACTION()}
        busy={remove.busy}
        onConfirm={() => {
          if (removing) remove.run(removing.id)
        }}
      />
    </ShellPage>
  )
}
