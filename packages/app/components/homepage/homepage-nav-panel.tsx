import { HomepageNavGroup } from '@/components/homepage/homepage-nav-group'
import { HomepageNavCard } from '@/components/homepage/homepage-nav-card'
import type { HomepageNavPanelProps } from '@/types/interfaces/homepage'
import { EDGE_GLASS_FILL_CLASS } from '@repo/ui/constants/tones'
import { GLASS_TRACK_KINDS } from '@repo/ui/constants/lib'
import { cn } from '@repo/ui/lib/utils'

export function HomepageNavPanel({ menu }: HomepageNavPanelProps) {
  return (
    <div
      data-glass-track={GLASS_TRACK_KINDS.HOVER}
      className={cn('max-w-[calc(100vw-2rem)]', EDGE_GLASS_FILL_CLASS, menu.panelClassName)}
    >
      {menu.lede ? (
        <p className="text-muted-foreground border-b px-4 py-3 text-[13px] leading-5">
          {menu.lede()}
        </p>
      ) : null}
      <div className="flex items-stretch divide-x">
        {menu.groups.map((group) => (
          <HomepageNavGroup key={group.id} group={group} />
        ))}
        {menu.cards.length ? (
          <ul className="flex w-[14.5rem] shrink-0 flex-col divide-y">
            {menu.cards.map((card) => (
              <HomepageNavCard key={card.id} card={card} />
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  )
}
