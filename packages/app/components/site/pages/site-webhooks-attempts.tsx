import {
  SITE_WEBHOOKS_DELIVERY_ID,
  SITE_WEBHOOKS_ENDPOINT,
  SITE_WEBHOOKS_REST_STEPS,
  SITE_WEBHOOKS_TRY_MS,
} from '@/constants/site-webhooks'
import { siteWebhooksState, siteWebhooksSteps, siteWebhooksTries } from '@/lib/site-webhooks'
import { DASHBOARD_DELIVERY_LOOKS } from '@/constants/dashboard-webhook-lists'
import { DASHBOARD_WEBHOOK_EVENTS } from '@repo/api/constants/dashboard-sets'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { HTTP_METHODS } from '@repo/ui/constants/http-methods'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { MethodTag } from '@repo/ui/components/method-tag'
import { SiteWindow } from '@/components/site/site-window'
import { Timeline } from '@repo/ui/components/timeline'
import { m } from '@repo/messages/paraglide/messages'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { Badge } from '@repo/ui/components/badge'
import { Lightning } from '@phosphor-icons/react'
import { useRef } from 'react'

export function SiteWebhooksAttempts() {
  const figure = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(figure)
  const still = useStillMotion()
  const steps = siteWebhooksSteps(SITE_WEBHOOKS_REST_STEPS)
  const turn = useCycle(steps, SITE_WEBHOOKS_TRY_MS, alive)
  const step = still ? steps - 1 : turn
  const look = DASHBOARD_DELIVERY_LOOKS()[siteWebhooksState(step)]

  return (
    <div ref={figure}>
      <SiteWindow
        label={m['site.webhooks.triesWindow']()}
        className="shadow-overlay"
        title={
          <>
            <Lightning aria-hidden className="text-muted-foreground size-4 shrink-0" />
            <span className="shrink-0 font-mono text-xs">
              {DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED}
            </span>
            <span className="text-muted-foreground min-w-0 flex-1 truncate font-mono text-xs font-normal">
              {SITE_WEBHOOKS_DELIVERY_ID}
            </span>
            <Badge variant={look.badge}>{look.label}</Badge>
          </>
        }
      >
        <div className="flex min-h-10 items-center gap-3 border-b px-4 py-1.5 font-mono text-xs">
          <MethodTag method={HTTP_METHODS.POST} size="bar" />
          <span className="text-muted-foreground min-w-0 flex-1 truncate">
            {SITE_WEBHOOKS_ENDPOINT}
          </span>
        </div>
        <div className="p-5">
          <Timeline items={siteWebhooksTries(step)} />
        </div>
      </SiteWindow>
    </div>
  )
}
