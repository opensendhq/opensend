import { HomepageConsolePreview } from '@/components/homepage/homepage-console-preview'
import { HomepageGetStarted } from '@/components/homepage/homepage-get-started'
import { HomepageHeroSection } from '@/components/homepage/homepage-hero-section'
import { HomepageInstall } from '@/components/homepage/homepage-install'
import { HomepageSourceTag } from '@/components/homepage/homepage-source-tag'
import { DESIGN_SYSTEM_API_SDK_LANGUAGES } from '@/constants/design-system-api'
import {
  HOMEPAGE_CONSOLE_CYCLE_MS,
  HOMEPAGE_CONSOLE_RISE,
  HOMEPAGE_DISPLAY_CLASS,
  HOMEPAGE_INSET_CLASS,
  HOMEPAGE_LEDE_CLASS,
  HOMEPAGE_STICKER_DROP,
  HOMEPAGE_STICKER_LATE_FLOAT,
  HOMEPAGE_STICKER_ROW_CLASS,
} from '@/constants/homepage'
import { HOMEPAGE_AI_TOOLS } from '@/constants/homepage-ai'
import { HOMEPAGE_CONSOLE_DEFAULT_VIEW, HOMEPAGE_CONSOLE_TABS } from '@/constants/homepage-console'
import type { HomepageConsoleView } from '@/types/types/homepage'
import { Package } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { FigureTabs } from '@repo/ui/components/figure-tabs'
import { Reveal } from '@repo/ui/components/reveal'
import { Sticker } from '@repo/ui/components/sticker'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { FEATURE_TONES, STICKER_SIZES, STICKER_TILTS } from '@repo/ui/constants/tones'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { cn } from '@repo/ui/lib/utils'
import { useMemo, useRef, useState } from 'react'

export function HomepageHero() {
  const homepageConsoleTabs = useMemo(() => HOMEPAGE_CONSOLE_TABS(), [])
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const [chosen, setChosen] = useState<HomepageConsoleView | null>(null)
  const turn = useCycle(HOMEPAGE_CONSOLE_TABS().length, HOMEPAGE_CONSOLE_CYCLE_MS, alive && !chosen)
  const view = chosen ?? HOMEPAGE_CONSOLE_TABS()[turn]?.value ?? HOMEPAGE_CONSOLE_DEFAULT_VIEW

  return (
    <HomepageHeroSection tone={FEATURE_TONES.BLUE}>
      <div data-page-hero className={cn(HOMEPAGE_INSET_CLASS, 'pt-16 lg:pt-24')}>
        <Reveal when="load">
          <HomepageSourceTag />
        </Reveal>
        <Reveal when="load" as="h1" delay={0.06} className={cn(HOMEPAGE_DISPLAY_CLASS, 'mt-7 max-w-[18ch] text-balance')}>
          {m['homepage.hero.title']()}
        </Reveal>
        <Reveal when="load" delay={0.12} className={cn(HOMEPAGE_LEDE_CLASS, 'mt-6 grid gap-3 text-pretty sm:gap-2')}>
          <p>{m['homepage.hero.lede']()}</p>
          <p>{m['homepage.hero.ledeHost']()}</p>
        </Reveal>
        <Reveal when="load" delay={0.18} className="mt-9 flex flex-wrap items-center gap-3">
          <HomepageGetStarted tone={FEATURE_TONES.BLUE} />
          <HomepageInstall tone={FEATURE_TONES.BLUE} />
        </Reveal>
      </div>
      <div className={cn(HOMEPAGE_INSET_CLASS, 'relative mt-16 md:mt-20')}>
        <div aria-hidden className={HOMEPAGE_STICKER_ROW_CLASS}>
          <Reveal when="load" from="down" delay={0.62} distance={HOMEPAGE_STICKER_DROP}>
            <span data-float className="block">
              <Sticker
                icon={BRAND_ICONS.MCP}
                label={m['homepage.hero.stickerMcp']()}
                size={STICKER_SIZES.LG}
              >
                {m['homepage.hero.stickerTools']({ count: HOMEPAGE_AI_TOOLS })}
              </Sticker>
            </span>
          </Reveal>
          <Reveal when="load" from="down" delay={0.74} distance={HOMEPAGE_STICKER_DROP}>
            <span data-float style={HOMEPAGE_STICKER_LATE_FLOAT} className="mt-2 block">
              <Sticker
                icon={Package}
                label={m['homepage.hero.stickerSdks']()}
                tone={FEATURE_TONES.NEUTRAL}
                tilt={STICKER_TILTS.RIGHT}
              >
                {m['homepage.hero.stickerSdksValue']({
                  count: DESIGN_SYSTEM_API_SDK_LANGUAGES.length,
                })}
              </Sticker>
            </span>
          </Reveal>
        </div>
        <Reveal when="load" delay={0.26} distance={HOMEPAGE_CONSOLE_RISE} duration={0.8}>
          <div
            ref={frame}
            onFocusCapture={() => setChosen(view)}
            className="bg-card shadow-overlay overflow-hidden rounded-t-xl border border-b-0"
          >
            <FigureTabs
              items={homepageConsoleTabs}
              value={view}
              onValueChange={setChosen}
              turn={alive && !chosen ? HOMEPAGE_CONSOLE_CYCLE_MS : undefined}
              aria-label={m['homepage.showcase.views']()}
              className="border-b"
            />
            <HomepageConsolePreview view={view} frameless />
          </div>
        </Reveal>
      </div>
    </HomepageHeroSection>
  )
}
