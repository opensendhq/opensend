import { HomepageHeroSection } from '@/components/homepage/homepage-hero-section'
import { HomepageLinkBadge } from '@/components/homepage/homepage-link-badge'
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
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { TONE_TAG_LINK_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { use } from 'react'
import { Link } from 'react-router'

export function SiteHero({
  lead,
  rest,
  docs,
  docsLabel,
  note,
  aside,
  wideAside = false,
  tag,
  actions,
  ownServer = false,
  steady = false,
  swapKey,
  children,
}: SiteHeroProps) {
  const page = use(SitePageContext)
  const brand = tag ? tag.brand : page?.link.mark
  const named = tag?.label ?? (brand ? page?.link.title() : undefined)
  const label = named ?? page?.menu?.label() ?? page?.link.title()
  const face = (
    <ToneTag
      icon={tag?.icon ?? page?.link.icon ?? SquaresFour}
      mark={brand ? <LanguageMark language={brand} /> : undefined}
      plain={tag?.plain}
    >
      {label}
    </ToneTag>
  )

  return (
    <HomepageHeroSection>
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
          {label ? (
            <Reveal when="load" className="flex flex-wrap items-center gap-3">
              {tag?.to ? (
                <Link to={tag.to} className={TONE_TAG_LINK_CLASS}>
                  {face}
                </Link>
              ) : (
                face
              )}
              <HomepageLinkBadge note={note} />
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
                  <Link
                    to={ownServer ? APP_PATHS.SELF_HOST : HOMEPAGE_SIGN_IN_PATH}
                    className="group no-underline"
                  >
                    {ownServer
                      ? m['homepage.selfHost.selfButton']()
                      : m['homepage.nav.getStarted']()}
                    <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                {docs ? (
                  <Button asChild size="lg" variant="outline">
                    <Link to={docs} className="no-underline">
                      <BookOpenText />
                      {docsLabel ?? m['site.kit.readDocs']()}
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
    </HomepageHeroSection>
  )
}
