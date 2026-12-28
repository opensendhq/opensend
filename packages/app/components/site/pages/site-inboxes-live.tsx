import { SiteWindow } from '@/components/site/site-window'
import { DASHBOARD_THREAD_COLUMNS, dashboardThreadsEmpty } from '@/constants/dashboard-thread-lists'
import { HOMEPAGE_LIVE_STATUS } from '@/constants/homepage'
import { SITE_INBOUND_EMAIL_TO } from '@/constants/site-inbound-mail'
import { SITE_INBOXES_ROW_MS } from '@/constants/site-inboxes'
import { SITE_INBOXES_NAME, SITE_INBOXES_THREADS } from '@/constants/site-inboxes-mail'
import { siteInboxesThreads } from '@/lib/site-inboxes'
import type { SiteInboxesLiveProps } from '@/types/interfaces/site-inboxes'
import { Tray } from '@phosphor-icons/react'
import { DASHBOARD_INBOX_FOLDERS } from '@repo/api/constants/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { StatusDot } from '@repo/ui/components/status-dot'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useMemo, useRef } from 'react'

export function SiteInboxesLive({ rows, className }: SiteInboxesLiveProps) {
  const threadColumns = useMemo(() => DASHBOARD_THREAD_COLUMNS(), [])
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const tick = useCycle(SITE_INBOXES_THREADS.length, SITE_INBOXES_ROW_MS, alive)

  return (
    <div ref={frame}>
      <SiteWindow
        label={m['site.inboxes.liveWindow']()}
        className={className}
        title={
          <>
            <Tray aria-hidden className="text-muted-foreground size-4 shrink-0" />
            <span className="shrink-0">{SITE_INBOXES_NAME}</span>
            <span className="text-muted-foreground min-w-0 flex-1 truncate font-normal max-sm:hidden">
              {SITE_INBOUND_EMAIL_TO}
            </span>
            <span className="text-muted-foreground ml-auto flex shrink-0 items-center gap-2 text-xs font-normal">
              <StatusDot status={HOMEPAGE_LIVE_STATUS} />
              {m['homepage.hero.live']()}
            </span>
          </>
        }
      >
        <div className="bg-background p-2 sm:p-5">
          <DataTable
            items={siteInboxesThreads(tick).slice(0, rows)}
            columns={threadColumns}
            itemKey={(thread) => thread.id}
            empty={dashboardThreadsEmpty(false, DASHBOARD_INBOX_FOLDERS.INBOX)}
          />
        </div>
      </SiteWindow>
    </div>
  )
}
