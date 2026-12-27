import { DocsText } from '@/components/docs/docs-text'
import { SiteSnippet } from '@/components/site/site-snippet'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { SITE_STEPS_CLASS } from '@/constants/site'
import { SITE_WEBHOOKS_EVENT_MS } from '@/constants/site-webhooks'
import { m } from '@repo/messages/paraglide/messages'
import { FigureStage } from '@repo/ui/components/figure-stage'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { cn } from '@repo/ui/lib/utils'
import { useRef, useState } from 'react'

export function SiteWebhooksEvents() {
  const stage = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(stage)
  const [chosen, setChosen] = useState<string | null>(null)
  const turn = useCycle(DOCS_FACTS.counts.events, SITE_WEBHOOKS_EVENT_MS, alive && !chosen)
  const open =
    DOCS_INDEX.events.find((event) => event.type === chosen) ??
    DOCS_INDEX.events[turn] ??
    DOCS_INDEX.events[0]

  if (!open) return null

  return (
    <div className={SITE_STEPS_CLASS}>
      <ul
        aria-label={m['site.webhooks.eventsList']()}
        className="bg-background flex min-w-0 flex-col"
      >
        {DOCS_INDEX.events.map((event) => {
          const active = event.type === open.type

          return (
            <li key={event.type} className="min-w-0 border-b last:border-b-0">
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setChosen(event.type)}
                className={cn(
                  'relative grid w-full cursor-pointer gap-1 px-6 py-3.5 text-left outline-none transition-hover sm:px-10 lg:px-16',
                  active ? 'bg-card' : 'hover:bg-card focus-visible:bg-card',
                )}
              >
                {active ? (
                  <span aria-hidden className="bg-tone absolute inset-y-0 left-0 w-0.5" />
                ) : null}
                <code
                  className={cn(
                    'font-mono text-[13px] transition-hover',
                    active ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {event.type}
                </code>
                <span className="text-muted-foreground text-[14px] leading-[1.55]">
                  <DocsText text={event.description} />
                </span>
              </button>
              {active ? (
                <div className="bg-card px-6 pb-5 sm:px-10 lg:hidden">
                  <SiteSnippet
                    code={event.payload}
                    language={CODE_LANGUAGES.JSON}
                    caption={event.type}
                    copyLabel={m['site.webhooks.copy']()}
                  />
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
      <FigureStage className="max-lg:hidden">
        <div ref={stage} className="min-w-0 flex-1 p-8 pt-14">
          <div className="sticky top-20">
            <SiteSnippet
              code={open.payload}
              language={CODE_LANGUAGES.JSON}
              caption={open.type}
              copyLabel={m['site.webhooks.copy']()}
            />
          </div>
        </div>
      </FigureStage>
    </div>
  )
}
