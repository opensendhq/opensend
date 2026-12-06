import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { HOMEPAGE_MOBILE_LINK_CLASS } from '@/constants/homepage-site'
import { homepageSiteLinks } from '@/lib/homepage-site'
import type { HomepageNavPanelProps } from '@/types/interfaces/homepage'
import { CaretDown } from '@phosphor-icons/react'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@repo/ui/components/collapsible'
import { SheetClose } from '@repo/ui/components/sheet'

export function HomepageMobileMenu({ menu }: HomepageNavPanelProps) {
  return (
    <Collapsible className="border-b">
      <CollapsibleTrigger className="text-foreground focus-visible:ring-ring group flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-3.5 text-[15px] font-medium outline-none focus-visible:ring-2">
        {menu.label()}
        <CaretDown className="text-muted-foreground size-3.5 transition-hover group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="grid gap-0.5 pb-3">
          {homepageSiteLinks(menu).map((link) => (
            <li key={link.id}>
              <SheetClose asChild>
                <HomepageSiteLink link={link} className={HOMEPAGE_MOBILE_LINK_CLASS}>
                  {link.title()}
                </HomepageSiteLink>
              </SheetClose>
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}
