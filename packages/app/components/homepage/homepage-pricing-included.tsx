import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { HOMEPAGE_PRICING_INCLUDED } from '@/constants/homepage-pricing'
import { siteFeaturesTone } from '@/constants/site-features-tones'
import { m } from '@repo/messages/paraglide/messages'
import { PixelCorner } from '@repo/ui/components/pixel-corner'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { TONE_CELL_CORNER_CLASS, TONE_TILE_GROUP_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepagePricingIncluded() {
  return (
    <HomepageSection className="bg-border grid gap-px">
      <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background py-14 lg:py-20')}>
        <HomepageHeading
          lead={m['homepage.pricing.includedLead']()}
          rest={m['homepage.pricing.includedRest']()}
        />
      </div>
      <ul className="bg-border grid gap-px sm:grid-cols-2 lg:grid-cols-3">
        {HOMEPAGE_PRICING_INCLUDED.map((item) => (
          <li
            key={item.id}
            data-tone={siteFeaturesTone(item.feature)}
            className={cn(
              TONE_TILE_GROUP_CLASS,
              'bg-background hover:bg-card relative flex flex-col gap-2 overflow-hidden p-6 transition-hover sm:p-8',
            )}
          >
            <PixelCorner flipped className={TONE_CELL_CORNER_CLASS} />
            <ToneTile icon={item.icon} lively />
            <span className="text-foreground mt-2 text-[15px] font-medium">{item.term()}</span>
            <span className="text-muted-foreground text-[13px] leading-5">{item.line()}</span>
          </li>
        ))}
      </ul>
    </HomepageSection>
  )
}
