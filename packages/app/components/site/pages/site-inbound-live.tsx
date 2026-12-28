import { SiteWindow } from '@/components/site/site-window'
import { DASHBOARD_RECEIVED_COLUMNS } from '@/constants/dashboard'
import { HOMEPAGE_LIVE_STATUS } from '@/constants/homepage'
import { SITE_INBOUND_MAILS, SITE_INBOUND_ROW_MS } from '@/constants/site-inbound'
import { SITE_INBOUND_AGES } from '@/constants/site-inbound-mail'
import { TrayArrowDown } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { StatusDot } from '@repo/ui/components/status-dot'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useMemo, useRef } from 'react'

export function SiteInboundLive() {
  const receivedColumns = useMemo(() => DASHBOARD_RECEIVED_COLUMNS(), [])
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const count = SITE_INBOUND_MAILS.length
  const tick = useCycle(count, SITE_INBOUND_ROW_MS, alive)
  const rows = SITE_INBOUND_AGES().flatMap((received, offset) => {
    const mail = SITE_INBOUND_MAILS[(tick - offset + count) % count]
    return mail ? [{ ...mail, received }] : []
  })

  return (
    <div ref={frame}>
      <SiteWindow
        label={m['site.inbound.liveWindow']()}
        className="shadow-overlay rounded-b-none border-b-0"
        title={
          <>
            <TrayArrowDown aria-hidden className="text-muted-foreground size-4 shrink-0" />
            <span className="shrink-0">{m['site.inbound.liveTitle']()}</span>
            <span className="text-muted-foreground min-w-0 flex-1 truncate font-normal max-sm:hidden">
              {m['site.inbound.liveLine']()}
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
            items={rows}
            columns={receivedColumns}
            itemKey={(row) => row.id}
            empty={{ title: m['site.inbound.liveEmpty']() }}
          />
        </div>
      </SiteWindow>
    </div>
  )
}
