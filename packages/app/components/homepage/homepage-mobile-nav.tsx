import { HomepageGithubButton } from '@/components/homepage/homepage-github-button'
import { HomepageMobileMenu } from '@/components/homepage/homepage-mobile-menu'
import { HOMEPAGE_SIGN_IN_PATH } from '@/constants/homepage'
import {
  HOMEPAGE_LINK_PRICING,
  HOMEPAGE_NAV_PRICING_AFTER,
  HOMEPAGE_SITE_MENUS,
} from '@/constants/homepage-site'
import { List, X } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@repo/ui/components/sheet'
import { ThemeSwitch } from '@repo/ui/components/theme-switch'
import { Fragment, useState } from 'react'
import { PageLink } from '@repo/ui/components/page-link'
import { useLocation } from 'react-router'

export function HomepageMobileNav() {
  const { pathname } = useLocation()
  const [openedAt, setOpenedAt] = useState<string | null>(null)

  return (
    <Sheet
      open={openedAt === pathname}
      onOpenChange={(next) => setOpenedAt(next ? pathname : null)}
    >
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={m['homepage.nav.openMenu']()}
          className="lg:hidden"
        >
          <List />
        </Button>
      </SheetTrigger>
      <SheetContent
        aria-describedby={undefined}
        className="flex w-full flex-col gap-0 p-0 sm:max-w-sm"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b pl-5 pr-3">
          <SheetTitle className="text-sm font-medium">{m['homepage.nav.menu']()}</SheetTitle>
          <div className="flex items-center gap-1">
            <ThemeSwitch className="size-9" />
            <SheetClose asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={m['homepage.nav.closeMenu']()}
              >
                <X />
              </Button>
            </SheetClose>
          </div>
        </div>
        <nav
          aria-label={m['homepage.nav.label']()}
          className="min-h-0 flex-1 overflow-y-auto px-3 py-1"
        >
          {HOMEPAGE_SITE_MENUS.map((menu) => (
            <Fragment key={menu.id}>
              <HomepageMobileMenu menu={menu} />
              {menu.id === HOMEPAGE_NAV_PRICING_AFTER ? (
                <SheetClose asChild>
                  <PageLink
                    to={APP_PATHS.PRICING}
                    className="text-foreground focus-visible:ring-ring block rounded-lg border-b px-2 py-3.5 text-[15px] font-medium no-underline outline-none focus-visible:ring-2"
                  >
                    {HOMEPAGE_LINK_PRICING.title()}
                  </PageLink>
                </SheetClose>
              ) : null}
            </Fragment>
          ))}
        </nav>
        <div className="grid shrink-0 gap-2 border-t p-4">
          <Button asChild size="lg">
            <PageLink to={HOMEPAGE_SIGN_IN_PATH} className="no-underline">
              {m['homepage.nav.getStarted']()}
            </PageLink>
          </Button>
          <Button asChild size="lg" variant="outline">
            <PageLink to={HOMEPAGE_SIGN_IN_PATH} className="no-underline">
              {m['homepage.nav.signIn']()}
            </PageLink>
          </Button>
          <HomepageGithubButton size="lg" variant="outline" />
        </div>
      </SheetContent>
    </Sheet>
  )
}
