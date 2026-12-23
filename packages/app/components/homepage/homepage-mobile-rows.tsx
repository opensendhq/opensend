import { HomepageMobileTitle } from '@/components/homepage/homepage-mobile-title'
import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { HOMEPAGE_MOBILE_LINK_CLASS, HOMEPAGE_MOBILE_ROWS_CLASS } from '@/constants/homepage-site'
import type { HomepageNavGroupProps } from '@/types/interfaces/homepage'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { SheetClose } from '@repo/ui/components/sheet'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'

export function HomepageMobileRows({ group }: HomepageNavGroupProps) {
  return (
    <>
      <HomepageMobileTitle group={group} />
      <ul className={HOMEPAGE_MOBILE_ROWS_CLASS}>
        {group.links.map((link) => (
          <li key={link.id}>
            <SheetClose asChild>
              <HomepageSiteLink link={link} className={HOMEPAGE_MOBILE_LINK_CLASS}>
                {link.title()}
                {link.soon ? (
                  <Badge variant={TIMELINE_TONES.NEUTRAL} className="ml-2">
                    {m['homepage.menu.soon']()}
                  </Badge>
                ) : null}
              </HomepageSiteLink>
            </SheetClose>
          </li>
        ))}
      </ul>
    </>
  )
}
