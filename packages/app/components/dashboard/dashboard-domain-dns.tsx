import {
  DASHBOARD_DNS_CONNECTIONS_OPEN,
  DASHBOARD_DNS_SETUP_LINE,
  DASHBOARD_DNS_SETUP_OPEN,
  DASHBOARD_DNS_SETUP_SENDING_LINE,
  dashboardDnsHeldBy,
} from '@/constants/dashboard-domain-copy'
import { DashboardDnsConnections } from '@/components/dashboard/dashboard-dns-connections'
import { useDashboardDomainDns } from '@/hooks/use-dashboard-domain-dns'
import type { DashboardDomainDnsProps } from '@/types/interfaces/dashboard-dns'
import { ArrowSquareOut, GlobeSimple } from '@phosphor-icons/react'
import { DASHBOARD_DNS_WRITABLE_ZONES } from '@repo/api/constants/dashboard-dns'
import { DASHBOARD_DOMAIN_STATUSES } from '@repo/api/constants/dashboard-sets'
import { receivingRecordOf } from '@repo/api/receiving-record'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Button } from '@repo/ui/components/button'
import { Notice } from '@repo/ui/components/notice'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardDomainDns({ domainId, settled }: DashboardDomainDnsProps) {
  const api = useDashboard()
  const reading = useDashboardDomainDns(domainId).data
  const domain = useQuery(api.domains.get.queryOptions({ id: domainId })).data
  const receiving = domain ? receivingRecordOf(domain) : null
  const isReceivingMissing =
    receiving !== null && receiving.status !== DASHBOARD_DOMAIN_STATUSES.VERIFIED
  const [connecting, setConnecting] = useState(false)

  if (reading?.setupUrl) {
    return (
      <Notice icon={GlobeSimple}>
        <span className="min-w-0 flex-1 basis-56">
          {isReceivingMissing ? DASHBOARD_DNS_SETUP_LINE() : DASHBOARD_DNS_SETUP_SENDING_LINE()}
        </span>
        <Button asChild size="sm" variant="outline">
          <a
            href={reading.setupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="no-underline"
          >
            {DASHBOARD_DNS_SETUP_OPEN()}
            <ArrowSquareOut />
          </a>
        </Button>
      </Notice>
    )
  }

  if (settled || !reading?.connected || reading.zone === null) return null
  if (!DASHBOARD_DNS_WRITABLE_ZONES.includes(reading.zone)) return null
  if (reading.connectionId === null && reading.candidates.length === 0) return null

  return (
    <>
      <Notice icon={GlobeSimple}>
        <span className="min-w-0 flex-1 basis-56">
          {dashboardDnsHeldBy(reading.zoneName, reading.account)}
        </span>
        <Button type="button" size="sm" variant="outline" onClick={() => setConnecting(true)}>
          {DASHBOARD_DNS_CONNECTIONS_OPEN()}
        </Button>
      </Notice>
      <DashboardDnsConnections open={connecting} onOpenChange={setConnecting} />
    </>
  )
}
