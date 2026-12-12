import {
  DASHBOARD_DNS_PUBLISH,
  DASHBOARD_DNS_PUBLISH_FAILED,
  DASHBOARD_DNS_PUBLISH_IDLE,
  DASHBOARD_DNS_PUBLISHED,
  dashboardDnsPublishedDescription,
} from '@/constants/dashboard-domain-copy'
import { DashboardDomainPublishDialog } from '@/components/dashboard/dashboard-domain-publish-dialog'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardDnsPublishState,
  DashboardDomainPublishProps,
} from '@/types/interfaces/dashboard-dns'
import { UploadSimple } from '@phosphor-icons/react'
import {
  DASHBOARD_DNS_PUBLISH_OUTCOMES,
  DASHBOARD_DNS_WRITABLE_ZONES,
} from '@repo/api/constants/dashboard-dns'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Button } from '@repo/ui/components/button'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardDomainPublish({ domainId, onPublished }: DashboardDomainPublishProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const reading = useQuery(api.domains.dns.queryOptions({ id: domainId }))
  const [asking, setAsking] = useState<DashboardDnsPublishState>(DASHBOARD_DNS_PUBLISH_IDLE)
  const [connectionId, setConnectionId] = useState('')
  const candidates = reading.data?.candidates ?? []

  const publish = useMutation(
    api.domains.publish.mutationOptions({
      onSuccess: (answer) => {
        if (answer.outcome === DASHBOARD_DNS_PUBLISH_OUTCOMES.NEEDS_CHOICE) {
          setAsking({ open: true, conflicts: answer.conflicts })
          return
        }
        setAsking(DASHBOARD_DNS_PUBLISH_IDLE)
        void queryClient.invalidateQueries(api.domains.pathFilter())
        toast.success(DASHBOARD_DNS_PUBLISHED(), {
          description: dashboardDnsPublishedDescription(
            answer.written.length,
            answer.conflicts.length + answer.failures.length,
          ),
        })
        onPublished?.(answer)
      },
      onError: dashboardFailed(DASHBOARD_DNS_PUBLISH_FAILED()),
    }),
  )

  const zone = reading.data?.zone ?? null
  if (zone === null || !DASHBOARD_DNS_WRITABLE_ZONES.includes(zone)) return null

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
        data-demo="dns-publish"
        disabled={publish.isPending}
        onClick={start}
      >
        <UploadSimple />
        {DASHBOARD_DNS_PUBLISH()}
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
