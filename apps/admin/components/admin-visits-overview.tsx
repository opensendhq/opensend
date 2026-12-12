import { AdminFigures } from '@/components/admin-figures'
import { AdminLoadFailed } from '@/components/admin-load-failed'
import { AdminSharePanel } from '@/components/admin-share-panel'
import {
  ADMIN_CHART_HEIGHT,
  ADMIN_SHARES_CLASS,
  ADMIN_TIGHT_STACK_CLASS,
  ADMIN_VISIT_TILES_CLASS,
} from '@/constants/admin-data'
import {
  ADMIN_BROWSER_LABELS,
  ADMIN_DEVICE_LABELS,
  ADMIN_SURFACE_LABELS,
  ADMIN_SYSTEM_LABELS,
} from '@/constants/admin-labels'
import { adminVisitFigures } from '@/lib/admin-figures'
import { adminCount, adminCountry, adminLabel } from '@/lib/admin-format'
import { adminSourceOf } from '@/lib/admin-rows'
import { adminVisitRows, adminVisitSeries } from '@/lib/admin-visits'
import type { AdminVisitsOverviewProps } from '@/types/interfaces/admin-data'
import { m } from '@repo/messages/paraglide/messages'
import { EntityStack } from '@repo/ui/components/analytics/entity-stack'
import { Panel } from '@repo/ui/components/overview/panel'

export function AdminVisitsOverview({ data, loading, failure, onRetry }: AdminVisitsOverviewProps) {
  if (failure) return <AdminLoadFailed message={failure} onRetry={onRetry} />

  return (
    <div className={ADMIN_TIGHT_STACK_CLASS}>
      <AdminFigures
        figures={adminVisitFigures(data)}
        loading={loading}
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
          loading={loading}
        />
        <AdminSharePanel
          title={m['admin.visits.sources']()}
          hint={m['admin.visits.shareHint']()}
          rows={data?.sources ?? []}
          labelOf={adminSourceOf}
          loading={loading}
        />
        <AdminSharePanel
          title={m['admin.visits.surfaces']()}
          hint={m['admin.visits.shareHint']()}
          rows={data?.surfaces ?? []}
          labelOf={(id) => adminLabel(ADMIN_SURFACE_LABELS, id)}
          loading={loading}
        />
        <AdminSharePanel
          title={m['admin.visits.countries']()}
          hint={m['admin.visits.shareHint']()}
          rows={data?.countries ?? []}
          labelOf={adminCountry}
          loading={loading}
        />
        <AdminSharePanel
          title={m['admin.visits.cities']()}
          hint={m['admin.visits.shareHint']()}
          rows={data?.cities ?? []}
          labelOf={(id) => adminLabel({}, id)}
          loading={loading}
        />
        <AdminSharePanel
          title={m['admin.visits.browsers']()}
          hint={m['admin.visits.shareHint']()}
          rows={data?.browsers ?? []}
          labelOf={(id) => adminLabel(ADMIN_BROWSER_LABELS, id)}
          loading={loading}
        />
        <AdminSharePanel
          title={m['admin.visits.systems']()}
          hint={m['admin.visits.shareHint']()}
          rows={data?.systems ?? []}
          labelOf={(id) => adminLabel(ADMIN_SYSTEM_LABELS, id)}
          loading={loading}
        />
        <AdminSharePanel
          title={m['admin.visits.devices']()}
          hint={m['admin.visits.shareHint']()}
          rows={data?.devices ?? []}
          labelOf={(id) => adminLabel(ADMIN_DEVICE_LABELS, id)}
          loading={loading}
        />
      </div>
    </div>
  )
}
