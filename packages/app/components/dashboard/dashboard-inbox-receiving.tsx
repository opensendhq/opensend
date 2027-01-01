import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardServerWay } from '@/hooks/use-dashboard-server-way'
import type { DashboardInboxReceivingRowProps } from '@/types/interfaces/dashboard-inboxes'
import { GlobeSimple } from '@phosphor-icons/react'
import { receivingRecordOf } from '@repo/api/receiving-record'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'

export function DashboardInboxReceiving({ inbox }: DashboardInboxReceivingRowProps) {
  const forwards = inbox ? inbox.receivingAddress !== null : false
  const arrives = inbox?.receiving ?? true
  const turnsOn = Boolean(useDashboardServerWay()?.writer)
  const api = useDashboard()
  const domainId = inbox?.domainId ?? ''
  const domain = useQuery(
    api.domains.get.queryOptions(
      { id: domainId },
      {
        enabled: turnsOn && !arrives && !forwards && domainId !== '',
        refetchInterval: DASHBOARD_LIVE_MS.STEADY,
      },
    ),
  ).data
  const isComing = turnsOn && domain !== undefined && receivingRecordOf(domain) !== null
  const isWaiting = forwards || isComing
  const hint = arrives
    ? forwards
      ? m['dashboard.inbox.receivingForwardedHint']()
      : m['dashboard.inbox.receivingHint']()
    : inbox && forwards
      ? m['dashboard.inbox.receivingWaitingHint']({ address: inbox.address })
      : isComing
        ? m['dashboard.inbox.receivingComing']()
        : turnsOn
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
