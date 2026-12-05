import { HomepageClosing } from '@/components/homepage/homepage-closing'
import { SiteRelated } from '@/components/site/site-related'
import type { SitePageProps } from '@/types/interfaces/site'

export function SitePage({ tone, related = true, closing = true, children }: SitePageProps) {
  return (
    <>
      <div data-tone={tone} className="contents">
        {children}
      </div>
      {related ? <SiteRelated /> : null}
      {closing ? <HomepageClosing /> : null}
    </>
  )
}
