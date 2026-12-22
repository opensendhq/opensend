import { SiteRowsCard } from '@/components/site/site-rows-card'
import { SITE_ABOUT_PLATFORM_PATH, siteAboutPlatform } from '@/constants/site-about'
import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react'
import { APP_NAME, APP_ORIGIN } from '@repo/api/constants/app-config'
import { m } from '@repo/messages/paraglide/messages'
import { AppMark } from '@repo/ui/components/app-mark'
import { Button } from '@repo/ui/components/button'
import { Link } from 'react-router'

export function SiteAboutPlatform() {
  return (
    <SiteRowsCard
      icon={AppMark}
      title={m['site.about.platformCardTitle']({ platform: APP_NAME })}
      line={m['site.about.platformCardLine']()}
      items={siteAboutPlatform()}
    >
      <Button asChild>
        <a href={APP_ORIGIN} target="_blank" rel="noopener noreferrer" className="no-underline">
          {m['site.about.platformSite']({ platform: APP_NAME })}
          <ArrowUpRight />
        </a>
      </Button>
      <Button asChild variant="outline" className="text-foreground">
        <Link to={SITE_ABOUT_PLATFORM_PATH} className="group no-underline">
          {m['site.about.platformLink']()}
          <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
        </Link>
      </Button>
    </SiteRowsCard>
  )
}
