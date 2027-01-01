import { HomepageLinkMark } from '@/components/homepage/homepage-link-mark'
import { HomepageNavCard } from '@/components/homepage/homepage-nav-card'
import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { HOMEPAGE_STAR_SYMBOL } from '@/constants/homepage'
import { HOMEPAGE_LINK_NOTE_LABELS } from '@/constants/homepage-link-notes'
import {
  HOMEPAGE_NAV_GROUP_TITLE_CLASS,
  HOMEPAGE_NAV_NAME_CLASS,
  HOMEPAGE_SITE_GROUP_KINDS,
} from '@/constants/homepage-site'
import { useHomepageStars } from '@/hooks/use-homepage-stars'
import { homepageMenuLine } from '@/lib/homepage-site'
import { homepageStarsLabel } from '@/lib/homepage-stars'
import type { HomepageNavGroupProps, HomepageSiteLink as SiteLink } from '@/types/interfaces/homepage'
import { ListItem, NavigationMenuLink } from '@repo/ui/components/navigation-menu'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepageNavGroup({ group }: HomepageNavGroupProps) {
  const plain = group.kind === HOMEPAGE_SITE_GROUP_KINDS.ROWS || !group.kind
  const stars = useHomepageStars()
  const badgeOf = (link: SiteLink): string | undefined => {
    if (link.note) return HOMEPAGE_LINK_NOTE_LABELS[link.note]()
    if (link.stars && stars !== null) return `${HOMEPAGE_STAR_SYMBOL} ${homepageStarsLabel(stars)}`
    return undefined
  }

  const title = group.title ? (
    <p className={cn(STRIP_LABEL_CLASS, HOMEPAGE_NAV_GROUP_TITLE_CLASS)}>{group.title()}</p>
  ) : null

  if (group.kind === HOMEPAGE_SITE_GROUP_KINDS.CARDS) {
    return (
      <div className={cn('flex min-w-0 flex-1 flex-col', group.className)}>
        {title}
        <ul className="flex flex-1 flex-col divide-y">
          {group.links.map((card) => (
            <HomepageNavCard key={card.id} card={card} tall={group.links.length === 1} />
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div className={cn('min-w-0 flex-1', group.className)}>
      {title}
      <ul className={cn('grid py-1.5', group.listClassName)}>
        {group.links.map((link) =>
          plain ? (
            <ListItem
              key={link.id}
              href={link.to ?? link.href}
              target={link.href && !link.sameTab ? '_blank' : undefined}
              rel={link.href && !link.sameTab ? 'noopener noreferrer' : undefined}
              title={link.title()}
              icon={link.icon}
              badge={badgeOf(link)}
            >
              {homepageMenuLine(link)}
            </ListItem>
          ) : (
            <li key={link.id}>
              <NavigationMenuLink asChild>
                <HomepageSiteLink link={link} className={HOMEPAGE_NAV_NAME_CLASS} data-glass-item>
                  <HomepageLinkMark link={link} className="size-4" />
                  {(link.name ?? link.title)()}
                </HomepageSiteLink>
              </NavigationMenuLink>
            </li>
          ),
        )}
      </ul>
    </div>
  )
}
