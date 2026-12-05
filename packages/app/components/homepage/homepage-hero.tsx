import { HomepageAgentPrompt } from '@/components/homepage/homepage-agent-prompt'
import { HomepageConsolePreview } from '@/components/homepage/homepage-console-preview'
import { HomepageHostLinks } from '@/components/homepage/homepage-host-links'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HomepageSourceTag } from '@/components/homepage/homepage-source-tag'
import {
  HOMEPAGE_CONSOLE_CYCLE_MS,
  HOMEPAGE_CONSOLE_RISE,
  HOMEPAGE_DISPLAY_CLASS,
  HOMEPAGE_INSET_CLASS,
  HOMEPAGE_LEDE_CLASS,
  HOMEPAGE_SIGN_IN_PATH,
  HOMEPAGE_STICKER_DROP,
  HOMEPAGE_STICKER_LATE_FLOAT,
  HOMEPAGE_STICKER_ROW_CLASS,
} from '@/constants/homepage'
import { HOMEPAGE_CONSOLE_DEFAULT_VIEW, HOMEPAGE_CONSOLE_TABS } from '@/constants/homepage-console'
import { useHomepageStars } from '@/hooks/use-homepage-stars'
import { homepageStarsLabel } from '@/lib/homepage-stars'
import type { HomepageConsoleView } from '@/types/types/homepage'
import { ArrowRight, GithubLogo, Plugs } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { FigureTabs } from '@repo/ui/components/figure-tabs'
import { PixelField } from '@repo/ui/components/pixel-field'
import { Reveal } from '@repo/ui/components/reveal'
import { Sticker } from '@repo/ui/components/sticker'
import { PIXEL_PATTERNS, PIXEL_STRIP_CELL } from '@repo/ui/constants/pixel'
import { FEATURE_TONES, STICKER_TILTS } from '@repo/ui/constants/tones'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { cn } from '@repo/ui/lib/utils'
import { useRef, useState } from 'react'
import { Link } from 'react-router'

export function HomepageHero() {
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const stars = useHomepageStars()
  const [chosen, setChosen] = useState<HomepageConsoleView | null>(null)
  const turn = useCycle(HOMEPAGE_CONSOLE_TABS.length, HOMEPAGE_CONSOLE_CYCLE_MS, alive && !chosen)
  const view = chosen ?? HOMEPAGE_CONSOLE_TABS[turn]?.value ?? HOMEPAGE_CONSOLE_DEFAULT_VIEW

  return (
    <HomepageSection tone={FEATURE_TONES.BLUE} className="relative isolate overflow-hidden">
      <div aria-hidden className="text-tone absolute inset-0 -z-10 max-md:opacity-45">
        <PixelField pattern={PIXEL_PATTERNS.HERO} cell={PIXEL_STRIP_CELL} alive />
      </div>
      <div data-page-hero className={cn(HOMEPAGE_INSET_CLASS, 'pt-16 lg:pt-24')}>
        <Reveal when="load">
          <HomepageSourceTag />
        </Reveal>
        <Reveal when="load" as="h1" delay={0.06} className={cn(HOMEPAGE_DISPLAY_CLASS, 'mt-7 max-w-[18ch] text-balance')}>
          {m['homepage.hero.title']()}
        </Reveal>
        <Reveal when="load" as="p" delay={0.12} className={cn(HOMEPAGE_LEDE_CLASS, 'mt-6 max-w-[50ch]')}>
          {m['homepage.hero.lede']()}{' '}
          <span className="text-foreground">{m['homepage.hero.ledeStrong']()}</span>
        </Reveal>
        <Reveal when="load" delay={0.18} className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-4">
          <Button asChild size="lg">
            <Link to={HOMEPAGE_SIGN_IN_PATH} className="group no-underline">
              {m['homepage.nav.getStarted']()}
              <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
            </Link>
          </Button>
          <HomepageAgentPrompt tone={FEATURE_TONES.BLUE} />
          <HomepageHostLinks />
        </Reveal>
      </div>
      <div className={cn(HOMEPAGE_INSET_CLASS, 'relative mt-16 lg:mt-20')}>
        <div aria-hidden className={HOMEPAGE_STICKER_ROW_CLASS}>
          <Reveal when="load" from="down" delay={0.62} distance={HOMEPAGE_STICKER_DROP}>
            <span data-float className="block">
              <Sticker
                icon={GithubLogo}
                label={m['homepage.hero.stickerGithub']()}
                tone={FEATURE_TONES.NEUTRAL}
              >
                {stars
                  ? m['homepage.hero.stickerStars']({ count: homepageStarsLabel(stars) })
                  : m['homepage.hero.stickerSource']()}
              </Sticker>
            </span>
          </Reveal>
          <Reveal when="load" from="down" delay={0.74} distance={HOMEPAGE_STICKER_DROP}>
            <span data-float style={HOMEPAGE_STICKER_LATE_FLOAT} className="mt-2 block">
              <Sticker
                icon={Plugs}
                label={m['homepage.hero.stickerMcp']()}
                tilt={STICKER_TILTS.RIGHT}
              >
                {m['homepage.hero.stickerMcpValue']()}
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
              items={HOMEPAGE_CONSOLE_TABS}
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
    </HomepageSection>
  )
}
