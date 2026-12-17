import { HomepageSection } from '@/components/homepage/homepage-section'
import { SitePageMark } from '@/components/site/site-page-mark'
import {
  HOMEPAGE_INSET_CLASS,
  HOMEPAGE_LEDE_CLASS,
  HOMEPAGE_SIGN_IN_PATH,
} from '@/constants/homepage'
import {
  SITE_DISPLAY_CLASS,
  SITE_HERO_SPLIT_CLASS,
  SITE_HERO_STEADY_LEDE_CLASS,
} from '@/constants/site'
import { SitePageContext } from '@/lib/site-page-context'
import type { SiteHeroProps } from '@/types/interfaces/site'
import { ArrowRight, BookOpenText, SquaresFour } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { PixelField } from '@repo/ui/components/pixel-field'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { PIXEL_PATTERNS, PIXEL_STRIP_CELL } from '@repo/ui/constants/pixel'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { cn } from '@repo/ui/lib/utils'
import { use } from 'react'
import { Link } from 'react-router'

export function SiteHero({
  lead,
  rest,
  docs,
  soon = false,
  aside,
  wideAside = false,
  tag,
  actions,
  steady = false,
  swapKey,
  children,
}: SiteHeroProps) {
  const page = use(SitePageContext)
  const Mark = tag?.icon ?? (page?.link.mark ? SitePageMark : page?.link.icon) ?? SquaresFour
  const label = tag?.label ?? page?.menu?.label() ?? page?.link.title()

  return (
    <HomepageSection className="relative isolate overflow-hidden">
      <div aria-hidden className="text-tone absolute inset-0 -z-10 max-md:opacity-30">
        <PixelField pattern={PIXEL_PATTERNS.HERO} cell={PIXEL_STRIP_CELL} alive />
      </div>
      <div
        data-page-hero
        className={cn(
          HOMEPAGE_INSET_CLASS,
          'py-16 lg:py-24',
          aside ? SITE_HERO_SPLIT_CLASS : null,
          children ? 'pb-0 lg:pb-0' : null,
        )}
      >
        <div key={swapKey ? `${swapKey}-text` : undefined} className="min-w-0">
          {Mark && label ? (
            <Reveal when="load" className="flex flex-wrap items-center gap-3">
              <ToneTag icon={Mark}>{label}</ToneTag>
              {soon ? (
                <Badge variant={TIMELINE_TONES.NEUTRAL}>{m['homepage.menu.soon']()}</Badge>
              ) : null}
            </Reveal>
          ) : null}
          <Reveal when="load"
            as="h1"
            delay={0.06}
            className={cn(SITE_DISPLAY_CLASS, 'mt-7 text-balance', aside ? null : 'max-w-[18ch]')}
          >
            {lead}
          </Reveal>
          <Reveal when="load"
            as="p"
            delay={0.12}
            className={cn(
              HOMEPAGE_LEDE_CLASS,
              'mt-6 max-w-[48ch] text-pretty',
              steady ? SITE_HERO_STEADY_LEDE_CLASS : null,
            )}
          >
            {rest}
          </Reveal>
          <Reveal when="load" delay={0.18} className="mt-9 flex flex-wrap gap-3">
            {actions ?? (
              <>
                <Button asChild size="lg">
                  <Link to={HOMEPAGE_SIGN_IN_PATH} className="group no-underline">
                    {m['homepage.nav.getStarted']()}
                    <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                {docs ? (
                  <Button asChild size="lg" variant="outline">
                    <Link to={docs} className="no-underline">
                      <BookOpenText />
                      {m['site.kit.readDocs']()}
                    </Link>
                  </Button>
                ) : null}
              </>
            )}
          </Reveal>
        </div>
        {aside ? (
          <div
            key={swapKey ? `${swapKey}-aside` : undefined}
            className={cn('min-w-0', wideAside ? 'max-lg:hidden' : null)}
          >
            {aside}
          </div>
        ) : null}
      </div>
      {children ? (
        <div className={cn(HOMEPAGE_INSET_CLASS, 'relative mt-14 lg:mt-16')}>{children}</div>
      ) : null}
    </HomepageSection>
  )
}
