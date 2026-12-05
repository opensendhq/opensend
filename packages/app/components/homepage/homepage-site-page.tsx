import { HomepageDivider } from '@/components/homepage/homepage-divider'
import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteLoading } from '@/components/site/site-loading'
import { SiteNotFound } from '@/components/site/site-not-found'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_PAGE_HEADING_TAG } from '@/constants/homepage'
import { SITE_PAGE_VIEWS } from '@/constants/site-pages'
import { homepageSitePage, homepageSiteSiblings } from '@/lib/homepage-site'
import { SitePageContext } from '@/lib/site-page-context'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PixelField } from '@repo/ui/components/pixel-field'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { PIXEL_PATTERNS, PIXEL_STRIP_CELL } from '@repo/ui/constants/pixel'
import { cn } from '@repo/ui/lib/utils'
import { Suspense } from 'react'
import { Link, useLocation } from 'react-router'

export function HomepageSitePage() {
  const { pathname } = useLocation()
  const page = homepageSitePage(pathname)

  if (!page) return <SiteNotFound />

  const View = page.link.to ? SITE_PAGE_VIEWS[page.link.to] : undefined

  if (View) {
    return (
      <HomepageFrame>
        <SitePageContext value={page}>
          <Suspense fallback={<SiteLoading />}>
            <View />
          </Suspense>
        </SitePageContext>
      </HomepageFrame>
    )
  }

  const more = homepageSiteSiblings(page)
  const Mark = page.link.icon

  return (
    <HomepageFrame>
      <HomepageSection className="relative isolate overflow-hidden">
        <div aria-hidden className="text-gray-a8 absolute inset-0 -z-10">
          <PixelField pattern={PIXEL_PATTERNS.HERO} cell={PIXEL_STRIP_CELL} />
        </div>
        <div className={cn(HOMEPAGE_INSET_CLASS, 'py-16 lg:py-24')}>
          {page.menu ? (
            <ToneTag icon={Mark ?? ArrowRight}>{page.menu.label()}</ToneTag>
          ) : null}
          <HomepageHeading
            as={HOMEPAGE_PAGE_HEADING_TAG}
            lead={page.link.title()}
            rest={page.link.lede()}
            className="mt-6"
          />
          <p className="text-muted-foreground bg-card mt-8 inline-flex rounded-full border px-3 py-1 text-xs">
            {m['homepage.pages.pending']()}
          </p>
        </div>
      </HomepageSection>
      <HomepageDivider />
      {page.menu && more.length ? (
        <HomepageSection className="bg-border grid gap-px">
          <h2 className={cn(HOMEPAGE_INSET_CLASS, 'bg-background text-foreground py-6 text-sm font-medium')}>
            {m['homepage.pages.more']({ section: page.menu.label() })}
          </h2>
          <ul className="bg-border grid gap-px sm:grid-cols-2 lg:grid-cols-3">
            {more.map((link) => {
              const LinkMark = link.icon

              return (
                <li key={link.id} className="bg-background grid">
                  <Link
                    to={link.to ?? pathname}
                    className="hover:bg-card focus-visible:bg-card flex flex-col gap-2 p-6 no-underline outline-none transition-hover sm:p-8"
                  >
                    <span className="text-foreground flex size-5 items-center">
                      {LinkMark ? <LinkMark className="size-5" /> : <ArrowRight className="size-4" />}
                    </span>
                    <span className="text-foreground mt-2 text-[15px] font-medium">
                      {link.title()}
                    </span>
                    <span className="text-muted-foreground text-[13px] leading-5">
                      {link.lede()}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </HomepageSection>
      ) : null}
    </HomepageFrame>
  )
}
