import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_LEDE_CLASS } from '@/constants/homepage'
import { SITE_DISPLAY_CLASS } from '@/constants/site'
import { SITE_STATE_CELL_CLASS, SITE_STATE_LINKS } from '@/constants/site-state'
import type { SiteStateProps } from '@/types/interfaces/site'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PixelCorner } from '@repo/ui/components/pixel-corner'
import { PixelField } from '@repo/ui/components/pixel-field'
import { PixelGlyphs } from '@repo/ui/components/pixel-glyphs'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { PIXEL_PATTERNS, PIXEL_STRIP_CELL } from '@repo/ui/constants/pixel'
import {
  DOT_GROUND_CLASS,
  EDGE_SURFACE_CLASS,
  FEATURE_TONES,
  TONE_CELL_CORNER_CLASS,
  TONE_TILE_GROUP_CLASS,
} from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteState({
  code,
  icon,
  label,
  lead,
  rest,
  tone = FEATURE_TONES.BLUE,
  children,
}: SiteStateProps) {
  return (
    <HomepageFrame>
      <HomepageSection tone={tone} className="relative isolate overflow-hidden">
        <div aria-hidden className="text-tone absolute inset-0 -z-10 max-md:opacity-30">
          <PixelField pattern={PIXEL_PATTERNS.HERO} cell={PIXEL_STRIP_CELL} alive />
        </div>
        <div
          className={cn(
            HOMEPAGE_INSET_CLASS,
            'grid items-center gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:py-24',
          )}
        >
          <div className="min-w-0">
            <Reveal when="load">
              <ToneTag icon={icon}>{label}</ToneTag>
            </Reveal>
            <Reveal
              when="load"
              as="h1"
              delay={0.06}
              className={cn(SITE_DISPLAY_CLASS, 'mt-7 max-w-[14ch] text-balance')}
            >
              {lead}
            </Reveal>
            <Reveal
              when="load"
              as="p"
              delay={0.12}
              className={cn(HOMEPAGE_LEDE_CLASS, 'mt-6 max-w-[44ch] text-pretty')}
            >
              {rest}
            </Reveal>
            {children ? (
              <Reveal when="load" delay={0.18} className="mt-9 flex flex-wrap gap-3">
                {children}
              </Reveal>
            ) : null}
          </div>
          <Reveal when="load" delay={0.16} className="justify-self-start lg:justify-self-end">
            <div className={cn(EDGE_SURFACE_CLASS, DOT_GROUND_CLASS, 'p-6 sm:p-9')}>
              <PixelGlyphs text={code} label={code} live className="text-tone h-24 sm:h-32 lg:h-40" />
            </div>
          </Reveal>
        </div>
      </HomepageSection>
      <HomepageSection>
        <nav aria-label={m['site.state.linksLabel']()}>
          <ul className="bg-border grid gap-px sm:grid-cols-2 lg:grid-cols-4">
            {SITE_STATE_LINKS.map((link) => (
              <li key={link.id} className="grid min-w-0">
                <Link
                  to={link.to}
                  data-tone={link.tone}
                  className={cn(TONE_TILE_GROUP_CLASS, SITE_STATE_CELL_CLASS)}
                >
                  <PixelCorner flipped className={cn(TONE_CELL_CORNER_CLASS, 'size-10')} />
                  <span className="flex items-center justify-between gap-3">
                    <ToneTile icon={link.icon} lively />
                    <ArrowRight
                      aria-hidden
                      className="text-muted-foreground size-4 opacity-0 transition-hover group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100"
                    />
                  </span>
                  <span className="text-foreground mt-2 text-[15px] font-medium leading-5">
                    {link.title()}
                  </span>
                  <span className="text-muted-foreground text-[13px] leading-5">{link.line()}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </HomepageSection>
    </HomepageFrame>
  )
}
