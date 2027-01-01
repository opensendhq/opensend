import { HomepageMobileNames } from '@/components/homepage/homepage-mobile-names'
import { HomepageMobileRows } from '@/components/homepage/homepage-mobile-rows'
import { HOMEPAGE_MOBILE_APART_CLASS } from '@/constants/homepage-site'
import { homepageNameGroups, homepageRowGroups } from '@/lib/homepage-site'
import type { HomepageNavPanelProps } from '@/types/interfaces/homepage'
import { CaretDown } from '@phosphor-icons/react'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@repo/ui/components/collapsible'

export function HomepageMobileMenu({ menu }: HomepageNavPanelProps) {
  return (
    <Collapsible className="border-b">
      <CollapsibleTrigger className="text-foreground focus-visible:ring-ring group flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-3.5 text-[15px] font-medium outline-none focus-visible:ring-2">
        {menu.label()}
        <CaretDown className="text-muted-foreground size-3.5 transition-hover group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        {homepageRowGroups(menu).map((group) => (
          <HomepageMobileRows key={group.id} group={group} />
        ))}
        {homepageNameGroups(menu).map((group) => (
          <HomepageMobileNames key={group.id} group={group} />
        ))}
        {menu.apart && menu.strip ? (
          <div className={HOMEPAGE_MOBILE_APART_CLASS}>
            <HomepageMobileRows group={menu.strip} />
          </div>
        ) : null}
      </CollapsibleContent>
    </Collapsible>
  )
}
