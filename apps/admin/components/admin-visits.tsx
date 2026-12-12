import { AdminFigures } from '@/components/admin-figures'
import { AdminLoadFailed } from '@/components/admin-load-failed'
import { AdminPager } from '@/components/admin-pager'
import { AdminSharePanel } from '@/components/admin-share-panel'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_VISIT_COLUMNS } from '@/constants/admin-columns'
import {
  ADMIN_CHART_HEIGHT,
  ADMIN_QUERY_KEYS,
  ADMIN_QUERY_SCOPE,
  ADMIN_SHARES_CLASS,
  ADMIN_STACK_CLASS,
  ADMIN_TIGHT_STACK_CLASS,
  ADMIN_TIME_KINDS,
  ADMIN_VISIT_TILES_CLASS,
} from '@/constants/admin-data'
import {
  ADMIN_BROWSER_IDS,
  ADMIN_DEVICE_IDS,
  ADMIN_KIND_OPTIONS,
  ADMIN_SIGNED_OPTIONS,
  ADMIN_SURFACE_OPTIONS,
  ADMIN_SYSTEM_IDS,
  adminShareOptions,
} from '@/constants/admin-filters'
import {
  ADMIN_BROWSER_LABELS,
  ADMIN_DEVICE_LABELS,
  ADMIN_SURFACE_LABELS,
  ADMIN_SYSTEM_LABELS,
} from '@/constants/admin-labels'
import { ADMIN_VISIT_FILTERS } from '@/constants/admin-lists'
import { useAdminList } from '@/hooks/use-admin-list'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminVisitsRead, adminVisitsSummaryRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminEmpty } from '@/lib/admin-empty'
import { adminVisitFigures } from '@/lib/admin-figures'
import { adminFilterKept, adminFilterShown } from '@/lib/admin-filter'
import { adminCount, adminCountry, adminLabel } from '@/lib/admin-format'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { adminSourceOf, adminVisitItem } from '@/lib/admin-rows'
import { adminShareIds, adminVisitRows, adminVisitSeries } from '@/lib/admin-visits'
import type { AdminQuery } from '@/types/types/admin-data'
import type { DesignSystemOption } from '@repo/app/types/interfaces/design-system'
import { Footprints, MagnifyingGlass, X } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { fillPath } from '@repo/api/constants/paths'
import { DashboardFilterSelect } from '@repo/app/components/dashboard/dashboard-filter-select'
import { m } from '@repo/messages/paraglide/messages'
import { EntityStack } from '@repo/ui/components/analytics/entity-stack'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { Panel } from '@repo/ui/components/overview/panel'
import { SearchField } from '@repo/ui/components/search-field'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { SHELL_TOOLBAR_CLASS } from '@repo/ui/constants/shell'
import { cn } from '@repo/ui/lib/utils'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminVisits() {
  const time = useAdminTime(ADMIN_TIME_KINDS.PERIOD)
  const rows = useAdminList(ADMIN_VISIT_FILTERS)
  const country = rows.filterOf(ADMIN_QUERY.COUNTRY)
  const browser = rows.filterOf(ADMIN_QUERY.BROWSER)
  const system = rows.filterOf(ADMIN_QUERY.SYSTEM)
  const device = rows.filterOf(ADMIN_QUERY.DEVICE)
  const network = rows.filterOf(ADMIN_QUERY.NETWORK)
  const summary = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.VISITS_SUMMARY, time.query],
    queryFn: () => adminDataOf(adminVisitsSummaryRead(time.query)),
    placeholderData: keepPreviousData,
  })
  const query: AdminQuery = {
    ...time.query,
    [ADMIN_QUERY.SEARCH]: rows.search,
    [ADMIN_QUERY.KIND]: rows.filterOf(ADMIN_QUERY.KIND),
    [ADMIN_QUERY.SIGNED]: rows.filterOf(ADMIN_QUERY.SIGNED),
    [ADMIN_QUERY.SURFACE]: rows.filterOf(ADMIN_QUERY.SURFACE),
    [ADMIN_QUERY.NETWORK]: network,
    [ADMIN_QUERY.COUNTRY]: country,
    [ADMIN_QUERY.BROWSER]: browser,
    [ADMIN_QUERY.SYSTEM]: system,
    [ADMIN_QUERY.DEVICE]: device,
    ...rows.window,
  }
  const list = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.VISITS, query],
    queryFn: () => adminDataOf(adminVisitsRead(query)),
    placeholderData: keepPreviousData,
  })
  const data = summary.data
  const waiting = summary.isPending
  const countries = adminShareIds((data?.countries ?? []).map((entry) => entry.id), country)
  const select = (name: string, label: string, options: DesignSystemOption[]) => (
    <DashboardFilterSelect
      label={label}
      value={adminFilterShown(rows.filterOf(name))}
      onValueChange={(value) => rows.setFilter(name, adminFilterKept(value))}
      options={options}
    />
  )

  return (
    <ShellPage
      title={m['admin.visits.title']()}
      description={m['admin.visits.description']()}
      contentLabel={m['admin.visits.content']()}
      actions={
        <AdminTimeFilter label={m['admin.time.label']()} time={time} kind={ADMIN_TIME_KINDS.PERIOD} />
      }
    >
      <div className={ADMIN_STACK_CLASS}>
        {summary.isError ? (
          <AdminLoadFailed
            message={adminReachText(summary.error)}
            onRetry={() => void summary.refetch()}
          />
        ) : (
          <div className={ADMIN_TIGHT_STACK_CLASS}>
            <AdminFigures
              figures={adminVisitFigures(data)}
              loading={waiting}
              className={ADMIN_VISIT_TILES_CLASS}
            />
            <Panel wide title={m['admin.visits.chart']()} hint={m['admin.visits.chartHint']()}>
              <EntityStack
                overlaid
                series={adminVisitSeries(data)}
                rows={adminVisitRows(data)}
                height={ADMIN_CHART_HEIGHT}
                format={adminCount}
              />
            </Panel>
            <div className={ADMIN_SHARES_CLASS}>
              <AdminSharePanel
                title={m['admin.visits.pages']()}
                hint={m['admin.visits.shareHint']()}
                rows={data?.pages ?? []}
                labelOf={(id) => id}
                loading={waiting}
              />
              <AdminSharePanel
                title={m['admin.visits.sources']()}
                hint={m['admin.visits.shareHint']()}
                rows={data?.sources ?? []}
                labelOf={adminSourceOf}
                loading={waiting}
              />
              <AdminSharePanel
                title={m['admin.visits.surfaces']()}
                hint={m['admin.visits.shareHint']()}
                rows={data?.surfaces ?? []}
                labelOf={(id) => adminLabel(ADMIN_SURFACE_LABELS, id)}
                loading={waiting}
              />
              <AdminSharePanel
                title={m['admin.visits.countries']()}
                hint={m['admin.visits.shareHint']()}
                rows={data?.countries ?? []}
                labelOf={adminCountry}
                loading={waiting}
              />
              <AdminSharePanel
                title={m['admin.visits.cities']()}
                hint={m['admin.visits.shareHint']()}
                rows={data?.cities ?? []}
                labelOf={(id) => adminLabel({}, id)}
                loading={waiting}
              />
              <AdminSharePanel
                title={m['admin.visits.browsers']()}
                hint={m['admin.visits.shareHint']()}
                rows={data?.browsers ?? []}
                labelOf={(id) => adminLabel(ADMIN_BROWSER_LABELS, id)}
                loading={waiting}
              />
              <AdminSharePanel
                title={m['admin.visits.systems']()}
                hint={m['admin.visits.shareHint']()}
                rows={data?.systems ?? []}
                labelOf={(id) => adminLabel(ADMIN_SYSTEM_LABELS, id)}
                loading={waiting}
              />
              <AdminSharePanel
                title={m['admin.visits.devices']()}
                hint={m['admin.visits.shareHint']()}
                rows={data?.devices ?? []}
                labelOf={(id) => adminLabel(ADMIN_DEVICE_LABELS, id)}
                loading={waiting}
              />
            </div>
          </div>
        )}
        <div>
          <SectionHeading
            title={m['admin.visits.listTitle']()}
            description={m['admin.visits.listDescription']()}
          />
          <div
            role="group"
            aria-label={m['admin.visits.filtersLabel']()}
            className={cn('mb-3', SHELL_TOOLBAR_CLASS)}
          >
            <SearchField
              value={rows.query}
              onChange={rows.setQuery}
              aria-label={m['admin.visits.searchLabel']()}
              placeholder={m['admin.visits.searchPlaceholder']()}
            />
            {select(ADMIN_QUERY.KIND, m['admin.visits.kindLabel'](), ADMIN_KIND_OPTIONS())}
            {select(ADMIN_QUERY.SIGNED, m['admin.visits.signedLabel'](), ADMIN_SIGNED_OPTIONS())}
            {select(ADMIN_QUERY.SURFACE, m['admin.visits.surfaceLabel'](), ADMIN_SURFACE_OPTIONS())}
            {select(
              ADMIN_QUERY.COUNTRY,
              m['admin.visits.countryLabel'](),
              adminShareOptions(m['admin.visits.countryAny'](), countries, adminCountry),
            )}
            {select(
              ADMIN_QUERY.BROWSER,
              m['admin.visits.browserLabel'](),
              adminShareOptions(m['admin.visits.browserAny'](), ADMIN_BROWSER_IDS, (id) =>
                adminLabel(ADMIN_BROWSER_LABELS, id),
              ),
            )}
            {select(
              ADMIN_QUERY.SYSTEM,
              m['admin.visits.systemLabel'](),
              adminShareOptions(m['admin.visits.systemAny'](), ADMIN_SYSTEM_IDS, (id) =>
                adminLabel(ADMIN_SYSTEM_LABELS, id),
              ),
            )}
            {select(
              ADMIN_QUERY.DEVICE,
              m['admin.visits.deviceLabel'](),
              adminShareOptions(m['admin.visits.deviceAny'](), ADMIN_DEVICE_IDS, (id) =>
                adminLabel(ADMIN_DEVICE_LABELS, id),
              ),
            )}
            {network ? (
              <Button
                variant="outline"
                size="sm"
                aria-label={m['admin.visits.networkClear']()}
                onClick={() => rows.setFilter(ADMIN_QUERY.NETWORK, '')}
              >
                {m['admin.visits.networkChip']({ address: network })}
                <X aria-hidden />
              </Button>
            ) : null}
          </div>
          <div className="grid gap-3">
            <DataTable
              items={list.data?.data.map(adminVisitItem)}
              columns={ADMIN_VISIT_COLUMNS()}
              itemKey={(row) => row.id}
              isLoading={list.isPending}
              isError={list.isError}
              onRetry={() => void list.refetch()}
              rowHref={(row) => fillPath(ADMIN_APP_PATHS.VISIT, { id: row.id })}
              rowLabel={(row) => row.page}
              empty={adminEmpty(
                rows.narrowed || time.chosen,
                {
                  icon: Footprints,
                  title: m['admin.visits.emptyTitle'](),
                  description: m['admin.visits.emptyDescription'](),
                },
                {
                  icon: MagnifyingGlass,
                  title: m['admin.visits.noMatchTitle'](),
                  description: m['admin.visits.noMatchDescription'](),
                },
              )}
            />
            <AdminPager
              list={rows}
              total={list.data?.total}
              failed={list.isError}
              noun={m['admin.visits.noun']()}
            />
          </div>
        </div>
      </div>
    </ShellPage>
  )
}
