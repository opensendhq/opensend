import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import {
  DASHBOARD_SCREENS,
  DASHBOARD_TEST_EMAIL_LABEL,
  dashboardLogBadge,
  dashboardPath,
} from '@/constants/dashboard'
import { DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'
import {
  DASHBOARD_JSON_INDENT,
  DASHBOARD_LIST_LIMIT,
  DASHBOARD_LOADING_TITLE,
  DASHBOARD_PAGE_STACK_CLASS,
} from '@/constants/dashboard-live'
import {
  DASHBOARD_LOG_ERRORS_LINK,
  DASHBOARD_LOG_GONE_METHOD,
  DASHBOARD_LOG_REASON_NOTE,
  DASHBOARD_LOG_REASON_TITLE,
  DASHBOARD_LOG_TARGETS,
  dashboardLogTargetHref,
} from '@/constants/dashboard-logs'
import { docsPagePath } from '@/constants/docs-nav'
import { logDetailsOf, logReasonOf } from '@/lib/dashboard-rows'
import { ArrowSquareOut, ArrowUpRight, WarningCircle } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { MethodTag } from '@repo/ui/components/method-tag'
import { Notice } from '@repo/ui/components/notice'
import { PropertyList } from '@repo/ui/components/property-list'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { STATUS_TONES } from '@repo/ui/constants/ui'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'

export function DashboardLog() {
  const { id = '' } = useParams()
  const api = useDashboard()
  const log = useQuery(api.logs.get.queryOptions({ id }))
  const keys = useQuery(api.apiKeys.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }))

  if (log.isError) {
    return (
      <DashboardMissing
        eyebrow="Log"
        description="This request could not be loaded."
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
      eyebrow="Log"
      description="What one request asked and got back."
      title={
        <span className="flex min-w-0 flex-wrap items-center gap-3">
          {data ? <MethodTag method={data.method} size="bar" /> : null}
          <span className="min-w-0 truncate font-mono">{data?.path ?? DASHBOARD_LOADING_TITLE}</span>
          {data?.tool ? (
            <span className="text-muted-foreground min-w-0 truncate font-mono text-lg">
              {data.tool}
            </span>
          ) : null}
          {data ? <Badge variant={dashboardLogBadge(data.status)}>{data.status}</Badge> : null}
          {data?.mode === DASHBOARD_MODES.TEST ? (
            <Badge variant="neutral">{DASHBOARD_TEST_EMAIL_LABEL}</Badge>
          ) : null}
        </span>
      }
      actions={
        touched && target ? (
          <Button asChild size="sm" variant="outline">
            <Link to={target} className="no-underline">
              <ArrowUpRight />
              {DASHBOARD_LOG_TARGETS[touched.object]?.label}
            </Link>
          </Button>
        ) : null
      }
    >
      <div className={DASHBOARD_PAGE_STACK_CLASS}>
        {data?.error ? (
          <div>
            <SectionHeading
              title={DASHBOARD_LOG_REASON_TITLE}
              description={DASHBOARD_LOG_REASON_NOTE}
              action={
                <Button asChild size="sm" variant="ghost">
                  <Link to={docsPagePath('errors')} target="_blank" className="no-underline">
                    {DASHBOARD_LOG_ERRORS_LINK}
                    <ArrowSquareOut />
                  </Link>
                </Button>
              }
            />
            <div className="bg-card rounded-surface grid gap-5 border p-6">
              <Notice tone={STATUS_TONES.BAD} icon={WarningCircle} className="animate-none">
                {data.error.message}
              </Notice>
              <PropertyList items={logReasonOf(data.error)} />
            </div>
          </div>
        ) : null}
        <div className="bg-card rounded-surface border p-6">
          <PropertyList items={data ? logDetailsOf(data, keyName) : []} />
        </div>
        <div>
          <SectionHeading title="JSON" description="The log as the API returns it." />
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
