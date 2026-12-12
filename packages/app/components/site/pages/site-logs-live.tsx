import { SiteWindow } from '@/components/site/site-window'
import { HOMEPAGE_LIVE_STATUS } from '@/constants/homepage'
import {
  SITE_LOGS_ENTRIES,
  SITE_LOGS_LIVE_COLUMNS,
  SITE_LOGS_LIVE_MS,
  siteLogsLive,
} from '@/constants/site-logs'
import {
  SITE_OPERATIONS_FLUSH_TABLE_CLASS,
  SITE_OPERATIONS_HERO_WINDOW_CLASS,
} from '@/constants/site-operations'
import { ListMagnifyingGlass } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { StatusDot } from '@repo/ui/components/status-dot'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useMemo, useRef } from 'react'

export function SiteLogsLive() {
  const siteLogsLiveColumns = useMemo(() => SITE_LOGS_LIVE_COLUMNS(), [])
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const turn = useCycle(SITE_LOGS_ENTRIES.length, SITE_LOGS_LIVE_MS, alive)

  return (
    <div ref={frame} className="min-w-0">
      <SiteWindow
        label={m['site.logs.liveWindow']()}
        className={SITE_OPERATIONS_HERO_WINDOW_CLASS}
        title={
          <>
            <ListMagnifyingGlass aria-hidden className="text-muted-foreground size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{m['site.logs.liveTitle']()}</span>
            <span className="text-muted-foreground flex shrink-0 items-center gap-2 text-xs font-normal">
              <StatusDot status={HOMEPAGE_LIVE_STATUS} />
              {m['homepage.hero.live']()}
            </span>
          </>
        }
      >
        <DataTable
          items={siteLogsLive(turn)}
          columns={siteLogsLiveColumns}
          itemKey={(row) => row.id}
          empty={{ title: m['site.logs.listEmpty']() }}
          className={SITE_OPERATIONS_FLUSH_TABLE_CLASS}
        />
      </SiteWindow>
    </div>
  )
}
