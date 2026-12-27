import { HomepageIntro } from '@/components/homepage/homepage-intro'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { HOMEPAGE_SECTION_IDS, HOMEPAGE_SECTION_MARKS } from '@/constants/homepage'
import {
  HOMEPAGE_FEATURE_CELL_CLASS,
  HOMEPAGE_FEATURE_LINKS,
  HOMEPAGE_FEATURE_TITLES,
} from '@/constants/homepage-features'
import { siteFeaturesTone } from '@/constants/site-features-tones'
import { ArrowRight } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { MoreLink } from '@repo/ui/components/more-link'
import { PixelCorner } from '@repo/ui/components/pixel-corner'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { TONE_CELL_CORNER_CLASS, TONE_TILE_GROUP_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepageFeatures() {
  const mark = HOMEPAGE_SECTION_MARKS[HOMEPAGE_SECTION_IDS.FEATURES]

  return (
    <HomepageSection
      id={HOMEPAGE_SECTION_IDS.FEATURES}
      tone={mark.tone}
      className="bg-border grid gap-px"
    >
      <HomepageIntro
        section={HOMEPAGE_SECTION_IDS.FEATURES}
        lead={m['homepage.features.lead']()}
        rest={m['homepage.features.rest']()}
        className="bg-background"
      >
        <MoreLink to={APP_PATHS.FEATURES} className="mt-7">
          {m['homepage.features.all']()}
        </MoreLink>
      </HomepageIntro>
      <ul className="bg-border grid gap-px sm:grid-cols-2 lg:grid-cols-3">
        {HOMEPAGE_FEATURE_LINKS.map((link) => {
          const Mark = link.icon
          const title = HOMEPAGE_FEATURE_TITLES[link.id] ?? link.title

          return (
            <li
              key={link.id}
              data-tone={siteFeaturesTone(link.id)}
              className={cn(
                TONE_TILE_GROUP_CLASS,
                'bg-background relative grid overflow-hidden sm:max-lg:last:odd:col-span-2',
              )}
            >
              <PixelCorner flipped className={TONE_CELL_CORNER_CLASS} />
              <HomepageSiteLink link={link} className={HOMEPAGE_FEATURE_CELL_CLASS}>
                <span className="text-foreground flex min-h-9 items-center justify-between">
                  {Mark ? (
                    <ToneTile icon={Mark} lively className="size-9 rounded-lg [&_svg]:size-[18px]" />
                  ) : null}
                  <ArrowRight
                    aria-hidden
                    className="text-muted-foreground size-4 opacity-0 transition-hover group-hover/feature:opacity-100 group-focus-visible/feature:opacity-100"
                  />
                </span>
                <span className="text-foreground mt-5 flex flex-wrap items-center gap-2 text-[19px] font-medium leading-6 tracking-[-0.02em]">
                  {title()}
                  {link.soon ? (
                    <Badge variant={TIMELINE_TONES.NEUTRAL}>{m['homepage.menu.soon']()}</Badge>
                  ) : null}
                </span>
                <span className="text-muted-foreground mt-2 max-w-[34ch] text-[15px] leading-6">
                  {link.lede()}
                </span>
              </HomepageSiteLink>
            </li>
          )
        })}
      </ul>
    </HomepageSection>
  )
}
