import { HomepageLinkMark } from '@/components/homepage/homepage-link-mark'
import { HomepageMobileTitle } from '@/components/homepage/homepage-mobile-title'
import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import {
  HOMEPAGE_MOBILE_NAME_CLASS,
  HOMEPAGE_MOBILE_NAMES_CLASS,
} from '@/constants/homepage-site'
import type { HomepageNavGroupProps } from '@/types/interfaces/homepage'
import { SheetClose } from '@repo/ui/components/sheet'

export function HomepageMobileNames({ group }: HomepageNavGroupProps) {
  return (
    <>
      <HomepageMobileTitle group={group} />
      <ul className={HOMEPAGE_MOBILE_NAMES_CLASS}>
        {group.links.map((link) => (
          <li key={link.id} className="min-w-0">
            <SheetClose asChild>
              <HomepageSiteLink link={link} className={HOMEPAGE_MOBILE_NAME_CLASS}>
                <HomepageLinkMark link={link} className="size-4" />
                <span className="min-w-0 truncate">{(link.name ?? link.title)()}</span>
              </HomepageSiteLink>
            </SheetClose>
          </li>
        ))}
      </ul>
    </>
  )
}
