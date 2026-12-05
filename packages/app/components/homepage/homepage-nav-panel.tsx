import { HomepageNavCard } from '@/components/homepage/homepage-nav-card'
import { HomepageNavGroup } from '@/components/homepage/homepage-nav-group'
import type { HomepageNavPanelProps } from '@/types/interfaces/homepage'
import { cn } from '@repo/ui/lib/utils'

export function HomepageNavPanel({ menu }: HomepageNavPanelProps) {
  return (
    <div className={cn('max-w-[calc(100vw-2rem)]', menu.panelClassName)}>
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
