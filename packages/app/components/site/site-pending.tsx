import { HomepageDivider } from '@/components/homepage/homepage-divider'
import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageHeroSection } from '@/components/homepage/homepage-hero-section'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_PAGE_HEADING_TAG } from '@/constants/homepage'
import { SitePageContext } from '@/lib/site-page-context'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { cn } from '@repo/ui/lib/utils'
import { use } from 'react'

export function SitePending() {
  const page = use(SitePageContext)

  if (!page) return null

  return (
    <>
      <HomepageHeroSection>
        <div className={cn(HOMEPAGE_INSET_CLASS, 'py-16 lg:py-24')}>
          {page.menu ? (
            <ToneTag icon={page.link.icon ?? ArrowRight}>{page.menu.label()}</ToneTag>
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
      </HomepageHeroSection>
      <HomepageDivider />
    </>
  )
}
