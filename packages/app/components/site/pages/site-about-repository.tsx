import { HomepageSocialLinks } from '@/components/homepage/homepage-social-links'
import { SiteRowsCard } from '@/components/site/site-rows-card'
import { SITE_ABOUT_REPOSITORY_MARK, siteAboutRepository } from '@/constants/site-about'
import { ArrowUpRight } from '@phosphor-icons/react'
import { PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'

export function SiteAboutRepository() {
  return (
    <SiteRowsCard
      brand={SITE_ABOUT_REPOSITORY_MARK}
      title={m['site.about.repoCardTitle']()}
      line={m['site.about.repoCardLine']()}
      items={siteAboutRepository()}
    >
      <Button asChild variant="outline" className="text-foreground">
        <a
          href={PRODUCT_REPOSITORY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="no-underline"
        >
          {m['site.about.repoLink']()}
          <ArrowUpRight />
        </a>
      </Button>
      <HomepageSocialLinks />
    </SiteRowsCard>
  )
}
