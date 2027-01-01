import { HomepageNavGroup } from '@/components/homepage/homepage-nav-group'
import { HomepageNavCard } from '@/components/homepage/homepage-nav-card'
import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { HomepageStars } from '@/components/homepage/homepage-stars'
import {
  HOMEPAGE_NAV_STRIP_CLASS,
  HOMEPAGE_NAV_STRIP_NAME_CLASS,
} from '@/constants/homepage-site'
import type { HomepageNavPanelProps } from '@/types/interfaces/homepage'
import { NavigationMenuLink } from '@repo/ui/components/navigation-menu'
import { EDGE_GLASS_FILL_CLASS, STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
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
      {menu.strip ? (
        <div className={HOMEPAGE_NAV_STRIP_CLASS}>
          {menu.strip.title ? (
            <p className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground mr-2')}>
              {menu.strip.title()}
            </p>
          ) : null}
          <ul className="flex min-w-0 items-center">
            {menu.strip.links.map((link) => {
              const Mark = link.icon

              return (
                <li key={link.id}>
                  <NavigationMenuLink asChild>
                    <HomepageSiteLink
                      link={link}
                      className={HOMEPAGE_NAV_STRIP_NAME_CLASS}
                      data-glass-item
                    >
                      {Mark ? <Mark className="text-muted-foreground size-4 shrink-0" /> : null}
                      {link.title()}
                      {link.stars ? (
                        <HomepageStars className="text-muted-foreground text-xs" />
                      ) : null}
                    </HomepageSiteLink>
                  </NavigationMenuLink>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
