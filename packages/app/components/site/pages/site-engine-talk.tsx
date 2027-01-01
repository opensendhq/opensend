import { SiteWindow } from '@/components/site/site-window'
import { DASHBOARD_EMAIL_LOOKS } from '@/constants/dashboard-live'
import {
  SITE_ENGINE_FROM,
  SITE_ENGINE_LAST_LINE,
  SITE_ENGINE_LINE_CLASSES,
  SITE_ENGINE_LINE_MS,
  SITE_ENGINE_LINES,
  SITE_ENGINE_RECORDED,
  SITE_ENGINE_TO,
  SITE_ENGINE_TURNS,
} from '@/constants/site-engine'
import { dashboardDay } from '@/lib/dashboard-format'
import { ArrowRight, Lightning } from '@phosphor-icons/react'
import { DASHBOARD_EMAIL_STATUSES, DASHBOARD_WEBHOOK_EVENTS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { ProductMark } from '@repo/ui/components/product-mark'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { cn } from '@repo/ui/lib/utils'
import { useRef } from 'react'

export function SiteEngineTalk() {
  const figure = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(figure)
  const still = useStillMotion()
  const turn = useCycle(SITE_ENGINE_TURNS, SITE_ENGINE_LINE_MS, alive && !still)
  const said = alive && !still ? turn : SITE_ENGINE_LAST_LINE
  const taken = said >= SITE_ENGINE_LAST_LINE
  const look =
    DASHBOARD_EMAIL_LOOKS()[
      taken ? DASHBOARD_EMAIL_STATUSES.DELIVERED : DASHBOARD_EMAIL_STATUSES.SENT
    ]

  return (
    <div ref={figure} className="min-w-0">
      <SiteWindow
        label={m['site.engine.talkWindow']()}
        className="shadow-overlay"
        title={
          <>
            <ProductMark className="size-4" />
            <span className="flex min-w-0 flex-1 items-center gap-1.5">
              <span className="truncate">{SITE_ENGINE_FROM}</span>
              <ArrowRight aria-hidden className="text-muted-foreground size-3 shrink-0" />
              <span className="truncate">{SITE_ENGINE_TO}</span>
            </span>
            <Badge variant={look.badge}>{look.label}</Badge>
          </>
        }
      >
        <ol className="grid gap-2 px-4 py-4 text-xs leading-5">
          {SITE_ENGINE_LINES.map((line, index) => {
            const Mark = line.icon

            return (
              <li
                key={line.id}
                className={cn(
                  'flex min-w-0 items-start gap-2.5 transition-opacity duration-300',
                  index > said && 'opacity-20',
                )}
              >
                <Mark aria-hidden className="text-muted-foreground mt-[3px] size-3.5 shrink-0" />
                <span className={cn('min-w-0 break-all', SITE_ENGINE_LINE_CLASSES[line.by])}>
                  {line.text()}
                </span>
              </li>
            )
          })}
        </ol>
        <div
          className={cn(
            'flex min-h-11 items-center gap-2.5 border-t px-4 py-2 text-xs transition-opacity duration-300',
            !taken && 'opacity-20',
          )}
        >
          <Lightning aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="text-foreground shrink-0 font-mono">
            {DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELIVERED}
          </span>
          <span className="text-muted-foreground min-w-0 truncate">
            {m['site.engine.talkEvent']()}
          </span>
        </div>
        <p className="text-muted-foreground bg-muted/50 border-t px-4 py-2.5 text-xs leading-5">
          {m['site.engine.talkCaption']({ date: dashboardDay(SITE_ENGINE_RECORDED) })}
        </p>
      </SiteWindow>
    </div>
  )
}
