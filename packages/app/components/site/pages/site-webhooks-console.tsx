import {
  SITE_WEBHOOKS_DELIVERIES,
  SITE_WEBHOOKS_ENDPOINTS,
  SITE_WEBHOOKS_VIEW_ITEMS,
  SITE_WEBHOOKS_VIEW_MS,
  SITE_WEBHOOKS_VIEWS,
} from '@/constants/site-webhooks'
import {
  DASHBOARD_DELIVERY_COLUMNS,
  DASHBOARD_WEBHOOK_COLUMNS,
} from '@/constants/dashboard-webhook-lists'
import type { SiteWebhooksView } from '@/types/types/site-webhooks'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { FigureTabs } from '@repo/ui/components/figure-tabs'
import { DataTable } from '@repo/ui/components/data-table'
import { m } from '@repo/messages/paraglide/messages'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useMemo, useRef, useState } from 'react'

export function SiteWebhooksConsole() {
  const webhookColumns = useMemo(() => DASHBOARD_WEBHOOK_COLUMNS(), [])
  const deliveryColumns = useMemo(() => DASHBOARD_DELIVERY_COLUMNS(), [])
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const [chosen, setChosen] = useState<SiteWebhooksView | null>(null)
  const items = SITE_WEBHOOKS_VIEW_ITEMS()
  const turn = useCycle(items.length, SITE_WEBHOOKS_VIEW_MS, alive && !chosen)
  const view = chosen ?? items[turn]?.value ?? SITE_WEBHOOKS_VIEWS.ENDPOINTS

  return (
    <div
      ref={frame}
      onFocusCapture={() => setChosen(view)}
      className="bg-card shadow-overlay overflow-hidden rounded-t-xl border border-b-0"
    >
      <FigureTabs
        items={items}
        value={view}
        onValueChange={setChosen}
        aria-label={m['site.webhooks.consoleViews']()}
        className="border-b"
      />
      <div role="img" aria-label={m['site.webhooks.consoleWindow']()}>
        <div className="bg-background min-h-[17.5rem] p-2 select-none sm:p-5">
          {view === SITE_WEBHOOKS_VIEWS.ENDPOINTS ? (
            <DataTable
              items={SITE_WEBHOOKS_ENDPOINTS()}
              columns={webhookColumns}
              itemKey={(row) => row.id}
              empty={{ title: m['site.webhooks.tableEmpty']() }}
            />
          ) : (
            <DataTable
              items={SITE_WEBHOOKS_DELIVERIES()}
              columns={deliveryColumns}
              itemKey={(row) => row.id}
              empty={{ title: m['site.webhooks.tableEmpty']() }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
