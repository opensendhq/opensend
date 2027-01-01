import { HomepageLinkBadge } from '@/components/homepage/homepage-link-badge'
import { HomepageMobileTitle } from '@/components/homepage/homepage-mobile-title'
import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { HOMEPAGE_MOBILE_LINK_CLASS, HOMEPAGE_MOBILE_ROWS_CLASS } from '@/constants/homepage-site'
import type { HomepageNavGroupProps } from '@/types/interfaces/homepage'
import { SheetClose } from '@repo/ui/components/sheet'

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
                <HomepageLinkBadge note={link.note} className="ml-2" />
              </HomepageSiteLink>
            </SheetClose>
          </li>
        ))}
      </ul>
    </>
  )
}
