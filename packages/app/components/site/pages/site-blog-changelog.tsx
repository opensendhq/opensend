import { SiteCard } from '@/components/site/site-card'
import { ArrowRight, ClockCounterClockwise } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Link } from 'react-router'

export function SiteBlogChangelog() {
  return (
    <SiteCard
      icon={ClockCounterClockwise}
      title={m['homepage.pages.changelogTitle']()}
      className="shadow-overlay"
    >
      <div className="grid min-w-0 justify-items-start gap-5">
        <p className="text-muted-foreground text-[15px] leading-6">
          {m['site.blog.logCardLine']()}
        </p>
        <Button asChild variant="outline">
          <Link to={APP_PATHS.CHANGELOG} className="group no-underline">
            {m['site.blog.logLink']()}
            <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>
    </SiteCard>
  )
}
