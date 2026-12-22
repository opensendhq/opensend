import { DocsStatusLink } from '@/components/docs/docs-status-link'
import { DocsTabs } from '@/components/docs/docs-tabs'
import { HomepageGithubButton } from '@/components/homepage/homepage-github-button'
import { HomepageHomeLink } from '@/components/homepage/homepage-home-link'
import { DOCS_BAR_HEIGHT_CLASS, DOCS_BRAND_CLASS, DOCS_RAILS_CLASS } from '@/constants/docs'
import { HOMEPAGE_SIGN_IN_PATH } from '@/constants/homepage'
import type { DocsTopBarProps } from '@/types/interfaces/docs'
import { List, MagnifyingGlass } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { ThemeSwitch } from '@repo/ui/components/theme-switch'
import { cn } from '@repo/ui/lib/utils'
import { PageLink } from '@repo/ui/components/page-link'

export function DocsTopBar({ active, onSearch, onMenu }: DocsTopBarProps) {
  return (
    <header className="bg-background sticky top-0 z-40 border-b">
      <div className={cn(DOCS_RAILS_CLASS, DOCS_BAR_HEIGHT_CLASS, 'flex items-center')}>
        <div className={DOCS_BRAND_CLASS}>
          <HomepageHomeLink />
          <PageLink
            to={APP_PATHS.DOCS}
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring rounded-sm border-l pl-3 text-[13px] font-medium no-underline outline-none transition-hover focus-visible:ring-2"
          >
            {m['docs.bar.docs']()}
          </PageLink>
        </div>
        <div className="hidden h-full min-w-0 flex-1 px-3 lg:flex">
          <DocsTabs active={active} />
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-1 pl-1 pr-2 sm:gap-2 sm:px-4">
          <div className="flex shrink-0 items-center gap-0.5">
            <span className="contents max-[419px]:hidden">
              <DocsStatusLink />
            </span>
            <ThemeSwitch />
          </div>
          <HomepageGithubButton
            compact
            size="sm"
            variant="outline"
            className="max-md:hidden lg:max-xl:hidden"
          />
          <Button asChild variant="outline" size="sm" className="max-md:hidden">
            <PageLink to={HOMEPAGE_SIGN_IN_PATH} className="no-underline">
              {m['homepage.nav.signIn']()}
            </PageLink>
          </Button>
          <Button asChild size="sm" className="max-sm:hidden">
            <PageLink to={HOMEPAGE_SIGN_IN_PATH} className="no-underline">
              {m['homepage.nav.getStarted']()}
            </PageLink>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={m['docs.search.open']()}
            onClick={onSearch}
          >
            <MagnifyingGlass />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={m['docs.nav.browse']()}
            onClick={onMenu}
          >
            <List />
          </Button>
        </div>
      </div>
    </header>
  )
}
