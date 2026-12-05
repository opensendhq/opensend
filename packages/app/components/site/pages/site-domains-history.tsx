import { SiteWindow } from '@/components/site/site-window'
import { HOMEPAGE_CONSOLE_DOMAIN } from '@/constants/homepage-console'
import { SITE_DOMAINS_HISTORY } from '@/constants/site-domains'
import { Globe } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Timeline } from '@repo/ui/components/timeline'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'

export function SiteDomainsHistory() {
  return (
    <SiteWindow
      label={m['site.domains.historyWindow']()}
      title={
        <>
          <Globe aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{HOMEPAGE_CONSOLE_DOMAIN}</span>
          <Badge variant={TIMELINE_TONES.SUCCESS}>{m['homepage.console.recordVerified']()}</Badge>
        </>
      }
    >
      <div className="grid gap-4 p-5">
        <p className="text-muted-foreground text-xs font-medium">
          {m['site.domains.historyTitle']()}
        </p>
        <Timeline items={SITE_DOMAINS_HISTORY()} />
      </div>
    </SiteWindow>
  )
}
