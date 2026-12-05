import { HomepageIntro } from '@/components/homepage/homepage-intro'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteGate } from '@/components/site/site-gate'
import { HOMEPAGE_FIGURE_TITLE_CLASS, HOMEPAGE_SECTION_IDS } from '@/constants/homepage'
import { HOMEPAGE_PRODUCT_FIGURES } from '@/constants/homepage-figures'
import {
  HOMEPAGE_PRODUCT_CYCLE_MS,
  HOMEPAGE_PRODUCT_ENTRIES,
  HOMEPAGE_PRODUCT_ORDER,
  HOMEPAGE_PRODUCT_SLOT_CLASS,
  HOMEPAGE_PRODUCT_VIEWS,
} from '@/constants/homepage-product'
import type { HomepageProductView } from '@/types/types/homepage-product'
import { m } from '@repo/messages/paraglide/messages'
import { FigureStage } from '@repo/ui/components/figure-stage'
import { FigureTabs } from '@repo/ui/components/figure-tabs'
import { MoreLink } from '@repo/ui/components/more-link'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useRef, useState } from 'react'

export function HomepageShowcase() {
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const [chosen, setChosen] = useState<HomepageProductView | null>(null)
  const turn = useCycle(HOMEPAGE_PRODUCT_ORDER.length, HOMEPAGE_PRODUCT_CYCLE_MS, alive && !chosen)
  const view = chosen ?? HOMEPAGE_PRODUCT_ORDER[turn] ?? HOMEPAGE_PRODUCT_VIEWS.EDITOR
  const entry = HOMEPAGE_PRODUCT_ENTRIES[view]
  const Figure = HOMEPAGE_PRODUCT_FIGURES[view]

  return (
    <HomepageSection
      id={HOMEPAGE_SECTION_IDS.CONSOLE}
      tone={entry.tone}
      className="bg-border grid gap-px"
    >
      <HomepageIntro
        section={HOMEPAGE_SECTION_IDS.CONSOLE}
        lead={m['homepage.showcase.lead']()}
        rest={m['homepage.showcase.rest']()}
        className="bg-background"
      />
      <FigureTabs
        items={HOMEPAGE_PRODUCT_ORDER.map((id) => ({
          value: id,
          label: HOMEPAGE_PRODUCT_ENTRIES[id].label(),
          icon: HOMEPAGE_PRODUCT_ENTRIES[id].icon,
        }))}
        value={view}
        onValueChange={setChosen}
        aria-label={m['homepage.showcase.views']()}
      />
      <FigureStage>
        <div
          ref={frame}
          onFocusCapture={() => setChosen(view)}
          onPointerDownCapture={() => setChosen(view)}
          className="grid min-w-0 gap-5 p-4 pt-14 sm:p-10 sm:pt-14"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h3 className={HOMEPAGE_FIGURE_TITLE_CLASS}>
              <span className="text-foreground">{entry.lead()}</span> {entry.rest()}
            </h3>
            <MoreLink
              to={entry.to}
              label={m['homepage.showcase.moreAbout']({ feature: entry.label() })}
            >
              {m['homepage.showcase.more']()}
            </MoreLink>
          </div>
          <SiteGate className={HOMEPAGE_PRODUCT_SLOT_CLASS}>
            <Figure key={view} />
          </SiteGate>
        </div>
      </FigureStage>
    </HomepageSection>
  )
}
