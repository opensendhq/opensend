import { HomepageSocialLinks } from '@/components/homepage/homepage-social-links'
import { SiteCard } from '@/components/site/site-card'
import { siteAboutRepository } from '@/constants/site-about'
import { ArrowUpRight, GithubLogo } from '@phosphor-icons/react'
import { PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { PropertyList } from '@repo/ui/components/property-list'

export function SiteAboutRepository() {
  return (
    <SiteCard icon={GithubLogo} title={m['site.about.repoCardTitle']()} className="shadow-overlay">
      <div className="grid min-w-0 justify-items-start gap-6">
        <PropertyList items={siteAboutRepository()} columns={1} className="w-full" />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Button asChild variant="outline">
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
        </div>
      </div>
    </SiteCard>
  )
}
