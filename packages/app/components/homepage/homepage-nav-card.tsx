import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { HomepageStars } from '@/components/homepage/homepage-stars'
import {
  HOMEPAGE_NAV_CARD_CLASS,
  HOMEPAGE_NAV_CARD_FIELD_CLASS,
  HOMEPAGE_NAV_STAMP_CLASS,
} from '@/constants/homepage-site'
import { homepageMenuLine } from '@/lib/homepage-site'
import type { HomepageNavCardProps } from '@/types/interfaces/homepage'
import { ArrowUpRight } from '@phosphor-icons/react'
import { NavigationMenuLink } from '@repo/ui/components/navigation-menu'
import { PixelField } from '@repo/ui/components/pixel-field'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { PIXEL_EDGE_CELL, PIXEL_PATTERNS } from '@repo/ui/constants/pixel'
import { DOT_GROUND_CLASS, FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepageNavCard({ card, tall = false }: HomepageNavCardProps) {
  return (
    <li className="flex flex-1">
      <NavigationMenuLink asChild>
        <HomepageSiteLink link={card} className={HOMEPAGE_NAV_CARD_CLASS} data-glass-item>
          <span
            className={cn(
              DOT_GROUND_CLASS,
              'relative flex min-h-[3.75rem] flex-1 items-start justify-between border-b px-4 py-3.5',
            )}
          >
            {tall ? (
              <span data-tone={FEATURE_TONES.BLUE} className={HOMEPAGE_NAV_CARD_FIELD_CLASS}>
                <PixelField pattern={PIXEL_PATTERNS.RISE} cell={PIXEL_EDGE_CELL} />
              </span>
            ) : null}
            {card.icon ? <ToneTile icon={card.icon} className="size-8" /> : <span />}
            {card.stars ? (
              <HomepageStars className={HOMEPAGE_NAV_STAMP_CLASS} />
            ) : (
              <span className={cn(HOMEPAGE_NAV_STAMP_CLASS, 'px-1')}>
                <ArrowUpRight className="size-3.5 transition-hover motion-safe:group-hover/card:-translate-y-px motion-safe:group-hover/card:translate-x-px" />
              </span>
            )}
          </span>
          <span className="block px-4 py-3.5">
            <span className="text-foreground block text-[13px] font-medium leading-5">
              {card.title()}
            </span>
            <span className="text-muted-foreground mt-0.5 block text-xs leading-[1.5]">
              {homepageMenuLine(card)}
            </span>
          </span>
        </HomepageSiteLink>
      </NavigationMenuLink>
    </li>
  )
}
