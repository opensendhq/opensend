import {
  DASHBOARD_LOG_DESCRIPTION,
  DASHBOARD_LOG_EYEBROW,
  DASHBOARD_LOG_GONE_METHOD,
  DASHBOARD_LOG_TARGETS,
  dashboardLogTargetHref,
} from '@/constants/dashboard-logs'
import { DASHBOARD_JSON_INDENT, DASHBOARD_PAGE_STACK_CLASS } from '@/constants/dashboard-live'
import { DashboardLogReason } from '@/components/dashboard/dashboard-log-reason'
import { DashboardLogTitle } from '@/components/dashboard/dashboard-log-title'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-list-windows'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { PropertyList } from '@repo/ui/components/property-list'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { logDetailsOf } from '@/lib/dashboard-log-rows'
import { m } from '@repo/messages/paraglide/messages'
import { ArrowUpRight } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'

export function DashboardLog() {
  const { id = '' } = useParams()
  const api = useDashboard()
  const log = useQuery(api.logs.get.queryOptions({ id }))
  const keys = useQuery(api.apiKeys.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }))

  if (log.isError && !log.data) {
    return (
      <DashboardMissing
        eyebrow={m['dashboard.log.log']()}
        description={m['dashboard.log.thisRequestCouldNot']()}
        backHref={dashboardPath(DASHBOARD_SCREENS.LOGS)}
        onRetry={() => void log.refetch()}
      />
    )
  }

  const data = log.data
  const keyName = keys.data?.data.find((key) => key.id === data?.keyId)?.name ?? null
  const touched = data?.resource && data.method !== DASHBOARD_LOG_GONE_METHOD ? data.resource : null
  const target = touched ? dashboardLogTargetHref(touched.object, touched.id) : null

  return (
    <ShellPage
      eyebrow={DASHBOARD_LOG_EYEBROW()}
      description={DASHBOARD_LOG_DESCRIPTION()}
      title={<DashboardLogTitle log={data} />}
      actions={
        touched && target ? (
          <Button asChild size="sm" variant="outline">
            <Link to={target} className="no-underline">
              <ArrowUpRight />
              {DASHBOARD_LOG_TARGETS[touched.object]?.label()}
            </Link>
          </Button>
        ) : null
      }
    >
      <div className={DASHBOARD_PAGE_STACK_CLASS}>
        {data?.error ? <DashboardLogReason error={data.error} /> : null}
        <div className="bg-card rounded-surface border p-6">
          <PropertyList items={data ? logDetailsOf(data, keyName) : []} />
        </div>
        <div>
          <SectionHeading
            title={m['dashboard.log.json']()}
            description={m['dashboard.log.theLogAsThe']()}
          />
          <CodeFigure
            code={data ? JSON.stringify(data, null, DASHBOARD_JSON_INDENT) : ''}
            plain
            caption="application/json"
          />
        </div>
      </div>
    </ShellPage>
  )
}
