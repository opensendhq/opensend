import {
  DASHBOARD_LOG_ALL_KEYS,
  DASHBOARD_LOG_OBJECT_CLEAR,
  DASHBOARD_LOG_OBJECT_LABEL,
  DASHBOARD_LOG_PARAMS,
  DASHBOARD_LOGS_DESCRIPTION,
  DASHBOARD_LOGS_SEARCH_LABEL,
  DASHBOARD_LOGS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-logs'
import {
  DASHBOARD_LOG_RANGE,
  DASHBOARD_LOG_TIME,
  DASHBOARD_LIST_LIMIT,
} from '@/constants/dashboard-list-windows'
import {
  DASHBOARD_LOG_METHOD_FILTERS,
  DASHBOARD_LOG_STATUS_FILTERS,
} from '@/constants/dashboard-log-lists'
import { DASHBOARD_HTTP_METHODS, DASHBOARD_LOG_OUTCOMES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_LOG_COLUMNS, DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { DASHBOARD_FILTER_ALL, dashboardEmpty } from '@/constants/dashboard-lists'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { TimeRangeFilter } from '@repo/ui/components/analytics/time-range-filter'
import { dashboardFilterOf, dashboardWindowOf } from '@/lib/dashboard-filters'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { TIME_RANGE_LABELS } from '@repo/ui/constants/time-range'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardTime } from '@/hooks/use-dashboard-time'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { FilterChip } from '@repo/ui/components/filter-chip'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { DataTable } from '@repo/ui/components/data-table'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { logRowOf } from '@/lib/dashboard-log-rows'
import { useSearchParams } from 'react-router'
import { Cube } from '@phosphor-icons/react'
import { useMemo } from 'react'

export function DashboardLogs() {
  const logColumns = useMemo(() => DASHBOARD_LOG_COLUMNS(), [])
  const logStatusFilters = useMemo(() => DASHBOARD_LOG_STATUS_FILTERS(), [])
  const logMethodFilters = useMemo(() => DASHBOARD_LOG_METHOD_FILTERS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const rows = useDashboardList()
  const [params, setParams] = useSearchParams()
  const [status, setStatus] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_LOG_STATUS_FILTERS().map((option) => option.value),
  )
  const [method, setMethod] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.METHOD,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_LOG_METHOD_FILTERS().map((option) => option.value),
  )
  const [time, setTime] = useDashboardTime(DASHBOARD_LOG_TIME)
  const outcome = dashboardFilterOf(status, valuesOf(DASHBOARD_LOG_OUTCOMES))
  const verb = dashboardFilterOf(method, valuesOf(DASHBOARD_HTTP_METHODS))
  const keyId = params.get(DASHBOARD_LOG_PARAMS.KEY) ?? undefined
  const resourceId = params.get(DASHBOARD_LOG_PARAMS.RESOURCE) ?? undefined
  const keys = useQuery(api.apiKeys.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }))
  const exporter = useDashboardExport(DASHBOARD_SCREENS.LOGS, (window) =>
    queryClient.query(
      api.logs.list.queryOptions({
        q: rows.search,
        outcome,
        method: verb,
        keyId,
        resourceId,
        ...dashboardWindowOf(time),
        limit: window.limit,
        offset: window.offset,
      }),
    ),
  )
  const list = useQuery(
    api.logs.list.queryOptions(
      {
        q: rows.search,
        outcome,
        method: verb,
        keyId,
        resourceId,
        ...dashboardWindowOf(time),
        ...rows.window,
      },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.STEADY },
    ),
  )
  const narrowed =
    Boolean(rows.search) ||
    outcome !== undefined ||
    verb !== undefined ||
    keyId !== undefined ||
    resourceId !== undefined ||
    time.range !== DASHBOARD_LOG_RANGE

  const narrowTo = (name: string) => (value: string | null) => {
    rows.setPage(1)
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value && value !== DASHBOARD_FILTER_ALL) next.set(name, value)
        else next.delete(name)
        return next
      },
      { replace: true },
    )
  }

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.LOGS]?.()}
      description={DASHBOARD_LOGS_DESCRIPTION()}
      contentLabel={m['dashboard.logs.results']()}
      actions={<DashboardExportMenu exporter={exporter} />}
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={DASHBOARD_LOGS_SEARCH_LABEL()}
            placeholder={DASHBOARD_LOGS_SEARCH_PLACEHOLDER()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          {resourceId ? (
            <FilterChip
              icon={Cube}
              label={DASHBOARD_LOG_OBJECT_LABEL()}
              value={resourceId}
              removeLabel={DASHBOARD_LOG_OBJECT_CLEAR()}
              onRemove={() => narrowTo(DASHBOARD_LOG_PARAMS.RESOURCE)(null)}
            />
          ) : null}
          <DashboardFilterSelect
            label={m['dashboard.logs.apiKey']()}
            value={keyId ?? DASHBOARD_FILTER_ALL}
            onValueChange={narrowTo(DASHBOARD_LOG_PARAMS.KEY)}
            options={[
              { value: DASHBOARD_FILTER_ALL, label: DASHBOARD_LOG_ALL_KEYS, description: '' },
              ...(keys.data?.data ?? []).map((key) => ({
                value: key.id,
                label: key.name,
                description: '',
              })),
            ]}
          />
          <DashboardFilterSelect
            label={m['dashboard.logs.status']()}
            value={status}
            onValueChange={rows.first(setStatus)}
            options={logStatusFilters}
          />
          <DashboardFilterSelect
            label={m['dashboard.logs.method']()}
            value={method}
            onValueChange={rows.first(setMethod)}
            options={logMethodFilters}
          />
          <TimeRangeFilter
            label={m['dashboard.logs.dates']()}
            text={TIME_RANGE_LABELS()[time.range]}
            value={time}
            onChange={rows.first(setTime)}
            defaultRange={DASHBOARD_LOG_RANGE}
          />
        </>
      }
    >
      <div className="grid gap-3" data-demo="logs-list">
        <DataTable
          items={list.data?.data.map(logRowOf)}
          columns={logColumns}
          itemKey={(row) => row.id}
          rowHref={(row) => dashboardPath(DASHBOARD_SCREENS.LOG, row.id)}
          rowLabel={(row) => `${row.method} /${row.path}`}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          empty={dashboardEmpty(DASHBOARD_SCREENS.LOGS, narrowed)}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.logs.requests']()}
        />
      </div>
    </ShellPage>
  )
}
