import { SiteCard } from '@/components/site/site-card'
import { SITE_ABOUT_PLATFORM_PATH, siteAboutPlatform } from '@/constants/site-about'
import { ArrowRight, ArrowUpRight, PaperPlaneTilt } from '@phosphor-icons/react'
import { APP_NAME, APP_ORIGIN } from '@repo/api/constants/app-config'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { PropertyList } from '@repo/ui/components/property-list'
import { Link } from 'react-router'

export function SiteAboutPlatform() {
  return (
    <SiteCard
      icon={PaperPlaneTilt}
      title={m['site.about.platformCardTitle']({ platform: APP_NAME })}
      className="shadow-overlay"
    >
      <div className="grid min-w-0 justify-items-start gap-6">
        <PropertyList items={siteAboutPlatform()} columns={1} className="w-full" />
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <a
              href={APP_ORIGIN}
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline"
            >
              {m['site.about.platformSite']({ platform: APP_NAME })}
              <ArrowUpRight />
            </a>
          </Button>
          <Button asChild variant="outline">
            <Link to={SITE_ABOUT_PLATFORM_PATH} className="group no-underline">
              {m['site.about.platformLink']()}
              <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </div>
      </div>
    </SiteCard>
  )
}
