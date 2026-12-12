import { DASHBOARD_TEST_EMAIL_LABEL, dashboardLogBadge } from '@/constants/dashboard'
import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import type { DashboardLogTitleProps } from '@/types/interfaces/dashboard-logs'
import { DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'
import { Badge } from '@repo/ui/components/badge'
import { MethodTag } from '@repo/ui/components/method-tag'

export function DashboardLogTitle({ log }: DashboardLogTitleProps) {
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-3">
      {log ? <MethodTag method={log.method} size="bar" /> : null}
      <span className="min-w-0 truncate font-mono">{log?.path ?? DASHBOARD_LOADING_TITLE()}</span>
      {log?.tool ? (
        <span className="text-muted-foreground min-w-0 truncate font-mono text-lg">{log.tool}</span>
      ) : null}
      {log ? <Badge variant={dashboardLogBadge(log.status)}>{log.status}</Badge> : null}
      {log?.mode === DASHBOARD_MODES.TEST ? (
        <Badge variant="neutral">{DASHBOARD_TEST_EMAIL_LABEL()}</Badge>
      ) : null}
    </span>
  )
}
