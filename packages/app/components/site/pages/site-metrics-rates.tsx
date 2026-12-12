import {
  DESIGN_SYSTEM_METRICS_ALL,
  DESIGN_SYSTEM_METRICS_BOUNCE_LIMIT,
  DESIGN_SYSTEM_METRICS_COMPLAINT_LIMIT,
  DESIGN_SYSTEM_METRICS_DOMAIN_COLUMNS,
} from '@/constants/design-system-metrics'
import { SITE_METRICS_DEFAULT_RANGE, siteMetricsView } from '@/constants/site-metrics'
import { m } from '@repo/messages/paraglide/messages'
import { ActivityArea } from '@repo/ui/components/analytics/activity-area'
import { DataTable } from '@repo/ui/components/data-table'
import { Panel } from '@repo/ui/components/overview/panel'
import { useMemo, useState } from 'react'

export function SiteMetricsRates() {
  const designSystemMetricsDomainColumns = useMemo(() => DESIGN_SYSTEM_METRICS_DOMAIN_COLUMNS(), [])
  const [domain, setDomain] = useState(DESIGN_SYSTEM_METRICS_ALL)
  const view = useMemo(
    () => siteMetricsView(SITE_METRICS_DEFAULT_RANGE, domain, DESIGN_SYSTEM_METRICS_ALL),
    [domain],
  )

  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-2">
      <Panel
        wide
        title={m['site.metrics.domainsTitle']()}
        hint={m['site.metrics.domainsHint']()}
      >
        <DataTable
          items={view.domains}
          columns={designSystemMetricsDomainColumns}
          itemKey={(row) => row.id}
          rowLabel={(row) => row.name}
          rowCurrent={(row) => row.id === domain}
          onRowClick={(row) =>
            setDomain(row.id === domain ? DESIGN_SYSTEM_METRICS_ALL : row.id)
          }
          empty={{ title: m['site.metrics.domainsEmpty']() }}
        />
      </Panel>
      <Panel title={m['site.metrics.bounceTitle']()} hint={DESIGN_SYSTEM_METRICS_BOUNCE_LIMIT()}>
        <ActivityArea
          data={view.bounceRate}
          label={m['site.metrics.bounceTitle']()}
          format={(value) => `${value}%`}
        />
      </Panel>
      <Panel
        title={m['site.metrics.complaintTitle']()}
        hint={DESIGN_SYSTEM_METRICS_COMPLAINT_LIMIT()}
      >
        <ActivityArea
          data={view.complaintRate}
          label={m['site.metrics.complaintTitle']()}
          format={(value) => `${value}%`}
        />
      </Panel>
    </div>
  )
}
