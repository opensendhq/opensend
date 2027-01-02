import { HomepageLinkBadge } from '@/components/homepage/homepage-link-badge'
import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { HomepageStatus } from '@/components/homepage/homepage-status'
import { HOMEPAGE_FOOTER_LINK_CLASS, HOMEPAGE_FOOTER_NOTE_CLASS } from '@/constants/homepage'
import { HOMEPAGE_LINK_NOTES } from '@/constants/homepage-link-notes'
import type { HomepageFooterGroupProps } from '@/types/interfaces/homepage'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepageFooterGroup({ menu, wide = false }: HomepageFooterGroupProps) {
  return (
    <div className="min-w-0">
      <p className={cn(STRIP_LABEL_CLASS, 'text-foreground')}>{menu.label()}</p>
      <ul className={cn('mt-3', wide && 'columns-2 gap-x-6')}>
        {menu.links.map((link) => (
          <li key={link.id} className="break-inside-avoid py-[3px] max-md:py-[5px] pointer-coarse:py-2">
            {link.status ? (
              <HomepageStatus plain />
            ) : (
              <HomepageSiteLink link={link} className={HOMEPAGE_FOOTER_LINK_CLASS}>
                {(menu.names && link.name ? link.name : link.title)()}
                {link.note === HOMEPAGE_LINK_NOTES.DEFAULT ? null : (
                  <HomepageLinkBadge note={link.note} className={HOMEPAGE_FOOTER_NOTE_CLASS} />
                )}
              </HomepageSiteLink>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
