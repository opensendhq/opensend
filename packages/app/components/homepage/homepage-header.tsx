import { HomepageGithubButton } from '@/components/homepage/homepage-github-button'
import { HomepageHomeLink } from '@/components/homepage/homepage-home-link'
import { HomepageMobileNav } from '@/components/homepage/homepage-mobile-nav'
import { HomepageNav } from '@/components/homepage/homepage-nav'
import {
  HOMEPAGE_INSET_CLASS,
  HOMEPAGE_RAILS_CLASS,
  HOMEPAGE_SIGN_IN_PATH,
} from '@/constants/homepage'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { ThemeSwitch } from '@repo/ui/components/theme-switch'
import { cn } from '@repo/ui/lib/utils'
import { PageLink } from '@repo/ui/components/page-link'

export function HomepageHeader() {
  return (
    <header className="bg-background sticky top-0 z-40 border-b">
      <div
        className={cn(
          HOMEPAGE_RAILS_CLASS,
          HOMEPAGE_INSET_CLASS,
          'flex h-14 items-center gap-6 lg:gap-8',
        )}
      >
        <HomepageHomeLink />
        <div className="hidden min-w-0 flex-1 lg:flex">
          <HomepageNav />
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <ThemeSwitch className="size-8 max-sm:hidden" />
          <HomepageGithubButton
            compact
            size="sm"
            variant="outline"
            className="max-sm:hidden"
          />
          <Button asChild variant="outline" size="sm" className="max-sm:hidden">
            <PageLink to={HOMEPAGE_SIGN_IN_PATH} className="no-underline">
              {m['homepage.nav.signIn']()}
            </PageLink>
          </Button>
          <Button asChild size="sm">
            <PageLink to={HOMEPAGE_SIGN_IN_PATH} className="no-underline">
              {m['homepage.nav.getStarted']()}
            </PageLink>
          </Button>
          <HomepageMobileNav />
        </div>
      </div>
    </header>
  )
}
