import {
  DASHBOARD_DNS_PUBLISH,
  DASHBOARD_DNS_PUBLISH_FAILED,
  DASHBOARD_DNS_PUBLISH_IDLE,
  DASHBOARD_DNS_PUBLISHED,
  DASHBOARD_RECEIVING_FAILED,
  DASHBOARD_RECEIVING_ON,
  DASHBOARD_RECEIVING_SET_AGAIN,
  DASHBOARD_RECEIVING_SOON,
  DASHBOARD_RECEIVING_STUCK,
  DASHBOARD_RECEIVING_TURN_ON,
  dashboardDnsPublishedDescription,
  dashboardReceivingElsewhere,
  dashboardReceivingEveryAddress,
  dashboardReceivingListedDescription,
  dashboardReceivingOnDescription,
  dashboardReceivingRecordLeft,
  dashboardReceivingSoonDescription,
  dashboardReceivingStuckDescription,
} from '@/constants/dashboard-domain-copy'
import { DashboardDomainPublishDialog } from '@/components/dashboard/dashboard-domain-publish-dialog'
import { domainReceives, publishStuck } from '@/lib/dashboard-domain-rows'
import { useDashboardDomainDns } from '@/hooks/use-dashboard-domain-dns'
import { useDashboardServerWay } from '@/hooks/use-dashboard-server-way'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardDnsPublishState,
  DashboardDomainPublishProps,
} from '@/types/interfaces/dashboard-dns'
import { Tray, UploadSimple } from '@phosphor-icons/react'
import {
  DASHBOARD_DNS_PUBLISH_OUTCOMES,
  DASHBOARD_DNS_STATES,
  DASHBOARD_DNS_WRITABLE_ZONES,
} from '@repo/api/constants/dashboard-dns'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Button } from '@repo/ui/components/button'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardDomainPublish({ domainId, onPublished }: DashboardDomainPublishProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const reading = useDashboardDomainDns(domainId)
  const [asking, setAsking] = useState<DashboardDnsPublishState>(DASHBOARD_DNS_PUBLISH_IDLE)
  const [connectionId, setConnectionId] = useState('')
  const candidates = reading.data?.candidates ?? []
  const way = useDashboardServerWay()
  const receiver = way?.receiver ?? null
  const writer = way?.writer ?? null
  const receives = reading.data?.state === DASHBOARD_DNS_STATES.READY

  const publish = useMutation(
    api.domains.publish.mutationOptions({
      onSuccess: (answer) => {
        if (answer.outcome === DASHBOARD_DNS_PUBLISH_OUTCOMES.NEEDS_CHOICE) {
          setAsking({ open: true, conflicts: answer.conflicts })
          return
        }
        setAsking(DASHBOARD_DNS_PUBLISH_IDLE)
        void queryClient.invalidateQueries(api.domains.pathFilter())
        if (receiver === null) {
          toast.success(DASHBOARD_DNS_PUBLISHED(), {
            description: dashboardDnsPublishedDescription(
              answer.written.length,
              answer.conflicts.length + answer.failures.length,
            ),
          })
        } else if (publishStuck(answer)) {
          toast.warning(DASHBOARD_RECEIVING_STUCK(), {
            description:
              writer === null
                ? dashboardReceivingElsewhere(answer.domain.name)
                : dashboardReceivingStuckDescription(writer),
          })
        } else if (!domainReceives(answer.domain)) {
          toast.info(DASHBOARD_RECEIVING_SOON(), {
            description:
              writer === null
                ? dashboardReceivingRecordLeft(answer.domain.name)
                : dashboardReceivingSoonDescription(answer.domain.name),
          })
        } else {
          toast.success(DASHBOARD_RECEIVING_ON(), {
            description:
              writer === null
                ? dashboardReceivingEveryAddress(answer.domain.name)
                : answer.zoneName === answer.domain.name
                  ? dashboardReceivingOnDescription(answer.domain.name)
                  : dashboardReceivingListedDescription(answer.domain.name),
          })
        }
        onPublished?.(answer)
      },
      onError: dashboardFailed(
        receiver === null ? DASHBOARD_DNS_PUBLISH_FAILED() : DASHBOARD_RECEIVING_FAILED(),
      ),
    }),
  )

  const zone = reading.data?.zone ?? null
  const isWritable = zone !== null && DASHBOARD_DNS_WRITABLE_ZONES.includes(zone)
  const isAskedOnly =
    receiver !== null &&
    writer === null &&
    reading.data?.state === DASHBOARD_DNS_STATES.UNMANAGED
  if (!isWritable && !isAskedOnly) return null

  const run = (replace: boolean) =>
    publish.mutate({ id: domainId, replace, ...(connectionId ? { connectionId } : {}) })

  const start = () => {
    if (candidates.length > 1 && !connectionId) {
      setAsking({ open: true, conflicts: [] })
      return
    }
    run(false)
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant={receiver !== null && receives ? 'outline' : 'default'}
        data-demo="dns-publish"
        disabled={publish.isPending}
        onClick={start}
      >
        {receiver === null ? <UploadSimple /> : <Tray />}
        {receiver === null
          ? DASHBOARD_DNS_PUBLISH()
          : receives
            ? DASHBOARD_RECEIVING_SET_AGAIN()
            : DASHBOARD_RECEIVING_TURN_ON()}
      </Button>
      <DashboardDomainPublishDialog
        open={asking.open}
        onOpenChange={(open) => {
          if (!open) setAsking(DASHBOARD_DNS_PUBLISH_IDLE)
        }}
        conflicts={asking.conflicts}
        candidates={candidates}
        connectionId={connectionId}
        onConnection={setConnectionId}
        busy={publish.isPending}
        onConfirm={() => run(asking.conflicts.length > 0)}
      />
    </>
  )
}
