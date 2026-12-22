import { SiteWindow } from '@/components/site/site-window'
import { DASHBOARD_EMAIL_LOOKS } from '@/constants/dashboard-live'
import { SITE_TRANSACTIONAL_FOUND_ADDRESS, siteTransactionalReason } from '@/constants/site-transactional'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { DASHBOARD_EMAIL_STATUSES } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { PropertyList } from '@repo/ui/components/property-list'
import { Timeline } from '@repo/ui/components/timeline'

export function SiteTransactionalReason() {
  const look = DASHBOARD_EMAIL_LOOKS()[DASHBOARD_EMAIL_STATUSES.BOUNCED]

  return (
    <SiteWindow
      label={m['site.transactional.reasonWindow']()}
      title={
        <>
          <EnvelopeSimple aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{m['site.transactional.mailReceipt']()}</span>
          <Badge variant={look.badge}>{look.label}</Badge>
        </>
      }
    >
      <div className="grid gap-6 p-5">
        <PropertyList
          items={[
            {
              id: 'to',
              label: m['site.emailApi.statusTo'](),
              value: SITE_TRANSACTIONAL_FOUND_ADDRESS,
              mono: true,
            },
          ]}
        />
        <Timeline items={siteTransactionalReason()} />
      </div>
    </SiteWindow>
  )
}
