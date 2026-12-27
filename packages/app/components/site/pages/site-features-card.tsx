import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { siteFeaturesTone } from '@/constants/site-features-tones'
import type { SiteFeaturesCardProps } from '@/types/interfaces/site-features'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { PixelCorner } from '@repo/ui/components/pixel-corner'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { TONE_CELL_CORNER_CLASS, TONE_TILE_GROUP_CLASS } from '@repo/ui/constants/tones'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { cn } from '@repo/ui/lib/utils'

export function SiteFeaturesCard({ link, className }: SiteFeaturesCardProps) {
  const Mark = link.icon

  return (
    <HomepageSiteLink
      link={link}
      tone={siteFeaturesTone(link.id)}
      className={cn(
        TONE_TILE_GROUP_CLASS,
        'group/card bg-background hover:bg-card focus-visible:bg-card relative flex min-w-0 flex-col gap-2 overflow-hidden p-6 no-underline outline-none transition-hover sm:p-8',
        className,
      )}
    >
      <PixelCorner flipped className={TONE_CELL_CORNER_CLASS} />
      <span className="flex min-h-7 items-center gap-2.5">
        {Mark ? <ToneTile icon={Mark} lively /> : null}
        {link.soon ? (
          <Badge variant={TIMELINE_TONES.NEUTRAL}>{m['homepage.menu.soon']()}</Badge>
        ) : null}
        <ArrowRight className="text-muted-foreground ml-auto size-4 shrink-0 transition-hover motion-safe:group-hover/card:translate-x-0.5" />
      </span>
      <span className="text-foreground mt-2 text-[17px] font-medium leading-6 tracking-[-0.01em]">
        {link.title()}
      </span>
      <span className="text-muted-foreground text-[14px] leading-[1.5]">{link.lede()}</span>
    </HomepageSiteLink>
  )
}
