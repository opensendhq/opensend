import { SiteWindow } from '@/components/site/site-window'
import { HOMEPAGE_SEND_SUBJECT } from '@/constants/homepage'
import { SITE_EMAIL_API_EVENTS, SITE_EMAIL_API_FACTS } from '@/constants/site-email-api'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { PropertyList } from '@repo/ui/components/property-list'
import { Timeline } from '@repo/ui/components/timeline'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'

export function SiteEmailApiStatus() {
  return (
    <SiteWindow
      label={m['site.emailApi.statusWindow']()}
      title={
        <>
          <EnvelopeSimple aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{HOMEPAGE_SEND_SUBJECT}</span>
          <Badge variant={TIMELINE_TONES.INFO}>{m['homepage.console.statusClicked']()}</Badge>
        </>
      }
    >
      <div className="grid gap-6 p-5">
        <PropertyList columns={2} className="gap-y-4" items={SITE_EMAIL_API_FACTS()} />
        <Timeline items={SITE_EMAIL_API_EVENTS()} />
      </div>
    </SiteWindow>
  )
}
