import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { useDashboardDomainDns } from '@/hooks/use-dashboard-domain-dns'
import { useDashboardServerWay } from '@/hooks/use-dashboard-server-way'
import { inboxReceivingSetUp } from '@/lib/dashboard-inbox-address'
import type { DashboardInboxReceivingRowProps } from '@/types/interfaces/dashboard-inboxes'
import { GlobeSimple } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { Link } from 'react-router'

export function DashboardInboxReceiving({ inbox }: DashboardInboxReceivingRowProps) {
  const forwards = inbox ? inbox.receivingAddress !== null : false
  const arrives = inbox?.receiving ?? true
  const way = useDashboardServerWay()
  const domainId = inbox?.domainId ?? ''
  const asks = Boolean(way?.receiver) && !arrives && !forwards && domainId !== ''
  const isSetUp = inboxReceivingSetUp(way, useDashboardDomainDns(domainId, asks).data)
  const isWaiting = forwards || isSetUp === true
  const hint = arrives
    ? forwards
      ? m['dashboard.inbox.receivingForwardedHint']()
      : m['dashboard.inbox.receivingHint']()
    : inbox && forwards
      ? m['dashboard.inbox.receivingWaitingHint']({ address: inbox.address })
      : isSetUp
        ? m['dashboard.inbox.receivingComing']()
        : isSetUp === false
          ? m['dashboard.inbox.receivingUnasked']()
          : m['dashboard.inbox.receivingOffHint']()

  return (
    <SettingsRow
      label={m['dashboard.inbox.receiving']()}
      hint={hint}
      badge={
        inbox ? (
          <Badge variant={arrives ? 'success' : 'warning'}>
            {arrives
              ? m['dashboard.inbox.receivingOn']()
              : isWaiting
                ? m['dashboard.inbox.receivingWaiting']()
                : m['dashboard.inbox.receivingOff']()}
          </Badge>
        ) : null
      }
      action={
        inbox?.domainId ? (
          <Button asChild size="sm" variant="outline">
            <Link
              to={dashboardPath(DASHBOARD_SCREENS.DOMAIN, inbox.domainId)}
              className="no-underline"
            >
              <GlobeSimple />
              {m['dashboard.inbox.openDomain']()}
            </Link>
          </Button>
        ) : null
      }
    />
  )
}
