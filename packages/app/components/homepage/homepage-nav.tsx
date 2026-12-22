import { HomepageNavPanel } from '@/components/homepage/homepage-nav-panel'
import {
  HOMEPAGE_LINK_PRICING,
  HOMEPAGE_NAV_PRICING_AFTER,
  HOMEPAGE_NAV_TRIGGER_CLASS,
  HOMEPAGE_SITE_MENUS,
} from '@/constants/homepage-site'
import { homepageSitePage } from '@/lib/homepage-site'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@repo/ui/components/navigation-menu'
import { Fragment } from 'react'
import { PageLink } from '@repo/ui/components/page-link'
import { cn } from '@repo/ui/lib/utils'
import { useLocation } from 'react-router'

export function HomepageNav() {
  const { pathname } = useLocation()
  const page = homepageSitePage(pathname)

  return (
    <NavigationMenu aria-label={m['homepage.nav.label']()}>
      <NavigationMenuList className="space-x-0.5">
        {HOMEPAGE_SITE_MENUS.map((menu) => (
          <Fragment key={menu.id}>
            <NavigationMenuItem>
              <NavigationMenuTrigger
                href={menu.overview?.to}
                aria-current={page?.menu?.id === menu.id ? 'true' : undefined}
                className={HOMEPAGE_NAV_TRIGGER_CLASS}
              >
                {menu.label()}
              </NavigationMenuTrigger>
              <NavigationMenuContent nudge={menu.nudge}>
                <HomepageNavPanel menu={menu} />
              </NavigationMenuContent>
            </NavigationMenuItem>
            {menu.id === HOMEPAGE_NAV_PRICING_AFTER ? (
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <PageLink
                    to={APP_PATHS.PRICING}
                    aria-current={page?.link.id === HOMEPAGE_LINK_PRICING.id ? 'page' : undefined}
                    className={cn(navigationMenuTriggerStyle(), HOMEPAGE_NAV_TRIGGER_CLASS)}
                  >
                    {m['homepage.menu.pricing']()}
                  </PageLink>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ) : null}
          </Fragment>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
