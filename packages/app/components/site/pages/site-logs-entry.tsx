import { SITE_LOGS_KEY_SITE, SITE_LOGS_OPENED } from '@/constants/site-logs'
import { logDetailsOf, logReasonOf } from '@/lib/dashboard-log-rows'
import { PropertyList } from '@repo/ui/components/property-list'
import { MethodTag } from '@repo/ui/components/method-tag'
import { SiteWindow } from '@/components/site/site-window'
import { dashboardLogBadge } from '@/constants/dashboard'
import { m } from '@repo/messages/paraglide/messages'
import { WarningCircle } from '@phosphor-icons/react'
import { STATUS_TONES } from '@repo/ui/constants/ui'
import { Notice } from '@repo/ui/components/notice'
import { Badge } from '@repo/ui/components/badge'

export function SiteLogsEntry() {
  const log = SITE_LOGS_OPENED()

  return (
    <SiteWindow
      label={m['site.logs.entryWindow']()}
      title={
        <>
          <MethodTag method={log.method} size="bar" />
          <span className="min-w-0 flex-1 truncate font-mono text-[13px]">{log.path}</span>
          <Badge variant={dashboardLogBadge(log.status)}>{log.status}</Badge>
        </>
      }
    >
      <div className="grid gap-5 p-5">
        {log.error ? (
          <>
            <Notice tone={STATUS_TONES.BAD} icon={WarningCircle} className="animate-none">
              {log.error.message}
            </Notice>
            <PropertyList columns={2} className="gap-y-4" items={logReasonOf(log.error)} />
          </>
        ) : null}
        <div className="border-t pt-5">
          <PropertyList
            columns={2}
            className="gap-y-4"
            items={logDetailsOf(log, SITE_LOGS_KEY_SITE)}
          />
        </div>
      </div>
    </SiteWindow>
  )
}
