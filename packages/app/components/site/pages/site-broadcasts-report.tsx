import { DASHBOARD_BROADCAST_LOOKS } from '@/constants/dashboard-broadcast-lists'
import { HOMEPAGE_PERCENT, HOMEPAGE_SHARE_FORMAT } from '@/constants/homepage'
import { siteBroadcastsReportFacts } from '@/constants/site-broadcasts'
import { PropertyList } from '@repo/ui/components/property-list'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { SiteWindow } from '@/components/site/site-window'
import { siteBroadcastsSent } from '@/lib/site-broadcasts'
import { IconTile } from '@repo/ui/components/icon-tile'
import { Progress } from '@repo/ui/components/progress'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Megaphone } from '@phosphor-icons/react'

export function SiteBroadcastsReport() {
  const sent = siteBroadcastsSent()

  if (!sent) return null

  const look = DASHBOARD_BROADCAST_LOOKS()[sent.status]
  const share = sent.recipients > 0 ? sent.delivered / sent.recipients : 0

  return (
    <SiteWindow
      label={m['site.broadcasts.reportWindow']()}
      className="text-foreground shadow-overlay"
      title={
        <>
          <IconTile icon={Megaphone} />
          <span className="min-w-0 flex-1 truncate">{sent.name}</span>
          <Badge variant={look.badge}>{look.label}</Badge>
        </>
      }
    >
      <div className="grid gap-5 p-5">
        <PropertyList columns={2} className="gap-y-4" items={siteBroadcastsReportFacts(sent)} />
        <div>
          <Progress value={share * HOMEPAGE_PERCENT} />
          <p className="text-muted-foreground mt-3 flex justify-between gap-3 text-xs tabular-nums">
            <span>
              {m['site.broadcasts.reportShare']({
                delivered: sent.delivered.toLocaleString(getLocale()),
                recipients: sent.recipients.toLocaleString(getLocale()),
              })}
            </span>
            <span>{new Intl.NumberFormat(getLocale(), HOMEPAGE_SHARE_FORMAT).format(share)}</span>
          </p>
        </div>
      </div>
    </SiteWindow>
  )
}
