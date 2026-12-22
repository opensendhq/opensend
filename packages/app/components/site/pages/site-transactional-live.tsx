import { SiteWindow } from '@/components/site/site-window'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { HOMEPAGE_LIVE_STATUS } from '@/constants/homepage'
import { SITE_OPERATIONS_FLUSH_TABLE_CLASS } from '@/constants/site-operations'
import {
  SITE_TRANSACTIONAL_LIVE_COLUMNS,
  SITE_TRANSACTIONAL_LIVE_MS,
  SITE_TRANSACTIONAL_MAILS,
  siteTransactionalLive,
} from '@/constants/site-transactional'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { StatusDot } from '@repo/ui/components/status-dot'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useMemo, useRef } from 'react'

export function SiteTransactionalLive() {
  const columns = useMemo(() => SITE_TRANSACTIONAL_LIVE_COLUMNS(), [])
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const turn = useCycle(SITE_TRANSACTIONAL_MAILS.length, SITE_TRANSACTIONAL_LIVE_MS, alive)

  return (
    <div ref={frame} className="min-w-0">
      <SiteWindow
        label={m['site.transactional.liveWindow']()}
        className="shadow-overlay"
        title={
          <>
            <EnvelopeSimple aria-hidden className="text-muted-foreground size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">
              {DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.EMAILS]?.()}
            </span>
            <span className="text-muted-foreground flex shrink-0 items-center gap-2 text-xs font-normal">
              <StatusDot status={HOMEPAGE_LIVE_STATUS} />
              {m['homepage.hero.live']()}
            </span>
          </>
        }
      >
        <DataTable
          items={siteTransactionalLive(turn)}
          columns={columns}
          itemKey={(row) => row.id}
          empty={{ title: m['site.transactional.liveWindow']() }}
          className={SITE_OPERATIONS_FLUSH_TABLE_CLASS}
        />
      </SiteWindow>
    </div>
  )
}
