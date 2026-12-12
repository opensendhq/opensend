import { HomepageStatus } from '@/components/homepage/homepage-status'
import { SiteCard } from '@/components/site/site-card'
import { ArrowRight, Pulse } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { statusPageHref } from '@repo/ui/lib/site-urls'
import { Link } from 'react-router'

export function SiteSupportStatus() {
  return (
    <SiteCard icon={Pulse} title={m['site.support.statusCardTitle']()} className="shadow-overlay">
      <div className="grid min-w-0 justify-items-start gap-5">
        <HomepageStatus />
        <p className="text-muted-foreground text-[15px] leading-6">
          {m['site.support.statusCardLine']()}
        </p>
        <Button asChild variant="outline">
          <Link to={statusPageHref()} className="group no-underline">
            {m['site.support.statusLink']()}
            <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>
    </SiteCard>
  )
}
