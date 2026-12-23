import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { HomepageStatus } from '@/components/homepage/homepage-status'
import { HOMEPAGE_FOOTER_LINK_CLASS, HOMEPAGE_FOOTER_SOON_CLASS } from '@/constants/homepage'
import type { HomepageFooterGroupProps } from '@/types/interfaces/homepage'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepageFooterGroup({ menu, wide = false }: HomepageFooterGroupProps) {
  return (
    <div className="min-w-0">
      <p className={cn(STRIP_LABEL_CLASS, 'text-foreground')}>{menu.label()}</p>
      <ul className={cn('mt-3', wide && 'columns-2 gap-x-6')}>
        {menu.links.map((link) => (
          <li key={link.id} className="break-inside-avoid py-[3px] max-md:py-[5px]">
            {link.status ? (
              <HomepageStatus plain />
            ) : (
              <HomepageSiteLink link={link} className={HOMEPAGE_FOOTER_LINK_CLASS}>
                {(menu.names && link.name ? link.name : link.title)()}
                {link.soon ? (
                  <Badge variant={TIMELINE_TONES.NEUTRAL} className={HOMEPAGE_FOOTER_SOON_CLASS}>
                    {m['homepage.menu.soon']()}
                  </Badge>
                ) : null}
              </HomepageSiteLink>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
