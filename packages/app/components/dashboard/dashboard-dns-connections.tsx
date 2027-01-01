import {
  DASHBOARD_DNS_CONNECT,
  DASHBOARD_DNS_CONNECT_FAILED,
  DASHBOARD_DNS_CONNECT_OPEN,
  DASHBOARD_DNS_CONNECT_STARTED,
  DASHBOARD_DNS_CONNECT_STARTED_DESCRIPTION,
  DASHBOARD_DNS_CONNECTIONS_DESCRIPTION,
  DASHBOARD_DNS_CONNECTIONS_TITLE,
  DASHBOARD_DNS_EMPTY_DESCRIPTION,
  DASHBOARD_DNS_EMPTY_SOON,
  DASHBOARD_DNS_EMPTY_TITLE,
  DASHBOARD_DNS_ID_COPY,
  DASHBOARD_DNS_ID_LABEL,
  DASHBOARD_DNS_LOADING,
  DASHBOARD_DNS_OFF_DESCRIPTION,
  DASHBOARD_DNS_OFF_TITLE,
  DASHBOARD_DNS_REMOVE,
  DASHBOARD_DNS_REMOVE_ACTION,
  DASHBOARD_DNS_REMOVE_DESCRIPTION,
  DASHBOARD_DNS_REMOVE_FAILED,
  DASHBOARD_DNS_REMOVED_TITLE,
  DASHBOARD_DNS_STATUS_LOOKS,
  dashboardDnsConnectionDetail,
  dashboardDnsRemovedDescription,
  dashboardDnsRemoveTitle,
} from '@/constants/dashboard-domain-copy'
import {
  DASHBOARD_NOT_LOADED_DESCRIPTION,
  DASHBOARD_NOT_LOADED_TITLE,
  DASHBOARD_SOON,
} from '@/constants/dashboard-live'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardSettingsIntegrationsRow } from '@/components/dashboard/dashboard-settings-integrations-row'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DashboardDnsConnectionsProps } from '@/types/interfaces/dashboard-dns'
import type { DashboardApiDnsConnection } from '@/types/types/dashboard-dns'
import { ArrowSquareOut, GlobeSimple, Plugs, Trash } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { CopyField } from '@repo/ui/components/copy-field'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { Notice } from '@repo/ui/components/notice'
import { Skeleton } from '@repo/ui/components/skeleton'
import { EMPTY_SLOT_SIZES, TONE_VALUES } from '@repo/ui/constants/ui'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { retryAction } from '@repo/ui/lib/empty-slot'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardDnsConnections({ open, onOpenChange }: DashboardDnsConnectionsProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const [removing, setRemoving] = useState<DashboardApiDnsConnection | null>(null)
  const [started, setStarted] = useState('')
  useResetOnOpen(open, () => setStarted(''))

  const connections = useQuery(
    api.domains.connections.queryOptions({}, { enabled: open, refetchOnWindowFocus: true }),
  )
  const refresh = () => queryClient.invalidateQueries(api.domains.pathFilter())
  const connect = useMutation(
    api.domains.connect.mutationOptions({
      onSuccess: (answer) => {
        setStarted(answer.url)
        const tab = window.open(answer.url, '_blank')
        if (tab) tab.opener = null
        toast.success(DASHBOARD_DNS_CONNECT_STARTED(), {
          description: DASHBOARD_DNS_CONNECT_STARTED_DESCRIPTION(),
        })
      },
      onError: dashboardFailed(DASHBOARD_DNS_CONNECT_FAILED()),
    }),
  )
  const disconnect = useMutation(
    api.domains.disconnect.mutationOptions({
      onSuccess: (removed) => {
        void refresh()
        setRemoving(null)
        toast.success(DASHBOARD_DNS_REMOVED_TITLE(), {
          description: dashboardDnsRemovedDescription(removed.removed, removed.restored),
        })
      },
      onError: dashboardFailed(DASHBOARD_DNS_REMOVE_FAILED()),
    }),
  )

  const data = connections.data
  const body = connections.isError && !data ? (
    <EmptySlot
      tone={TONE_VALUES.ERROR}
      size={EMPTY_SLOT_SIZES.COMPACT}
      title={DASHBOARD_NOT_LOADED_TITLE()}
      description={DASHBOARD_NOT_LOADED_DESCRIPTION()}
      action={retryAction(() => void connections.refetch())}
    />
  ) : !data ? (
    <div role="status" aria-label={DASHBOARD_DNS_LOADING()}>
      <Skeleton className="h-24 w-full" />
    </div>
  ) : !data.connected ? (
    <EmptySlot
      icon={Plugs}
      size={EMPTY_SLOT_SIZES.COMPACT}
      title={DASHBOARD_DNS_OFF_TITLE()}
      description={DASHBOARD_DNS_OFF_DESCRIPTION()}
    />
  ) : data.data.length === 0 ? (
    <EmptySlot
      icon={GlobeSimple}
      size={EMPTY_SLOT_SIZES.COMPACT}
      title={DASHBOARD_DNS_EMPTY_TITLE()}
      description={
        data.connectable ? DASHBOARD_DNS_EMPTY_DESCRIPTION() : DASHBOARD_DNS_EMPTY_SOON()
      }
    />
  ) : (
    <div>
      {data.data.map((connection) => {
        const look = DASHBOARD_DNS_STATUS_LOOKS()[connection.status]
        return (
          <DashboardSettingsIntegrationsRow
            key={connection.id}
            icon={GlobeSimple}
            title={connection.account}
            description={[
              dashboardDnsConnectionDetail(
                connection.provider,
                connection.accounts,
                connection.domains,
              ),
              connection.error ?? '',
            ]
              .join(' ')
              .trim()}
            badge={<Badge variant={look.badge}>{look.label}</Badge>}
            action={
              <Button
                type="button"
                size="sm"
                variant="destructiveOutline"
                disabled={disconnect.isPending}
                onClick={() => setRemoving(connection)}
              >
                <Trash />
                {DASHBOARD_DNS_REMOVE()}
              </Button>
            }
          >
            <CopyField
              variant="field"
              value={connection.id}
              name={DASHBOARD_DNS_ID_LABEL()}
              copyLabel={DASHBOARD_DNS_ID_COPY()}
              className="max-w-md"
            />
          </DashboardSettingsIntegrationsRow>
        )
      })}
    </div>
  )

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          frameTitle={DASHBOARD_DNS_CONNECTIONS_TITLE()}
          frameActions={
            <>
              <DialogClose asChild>
                <Button type="button" variant="ghost">
                  {m['common.actions.close']()}
                </Button>
              </DialogClose>
              {data?.connectable ? null : <Badge variant="neutral">{DASHBOARD_SOON()}</Badge>}
              <Button
                type="button"
                data-demo="dns-connect"
                disabled={!data?.connectable || connect.isPending}
                onClick={() => connect.mutate({})}
              >
                <Plugs />
                {DASHBOARD_DNS_CONNECT()}
              </Button>
            </>
          }
        >
          <DialogHeader>
            <DialogTitle>{DASHBOARD_DNS_CONNECTIONS_TITLE()}</DialogTitle>
            <DialogDescription>{DASHBOARD_DNS_CONNECTIONS_DESCRIPTION()}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            {started ? (
              <Notice icon={ArrowSquareOut}>
                <a href={started} target="_blank" rel="noopener noreferrer">
                  {DASHBOARD_DNS_CONNECT_OPEN()}
                </a>
              </Notice>
            ) : null}
            {body}
          </div>
        </DialogContent>
      </Dialog>
      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(next) => {
          if (!next) setRemoving(null)
        }}
        title={dashboardDnsRemoveTitle(removing?.account ?? '')}
        description={DASHBOARD_DNS_REMOVE_DESCRIPTION()}
        actionLabel={DASHBOARD_DNS_REMOVE_ACTION()}
        busy={disconnect.isPending}
        onConfirm={() => {
          if (removing) disconnect.mutate({ id: removing.id })
        }}
      />
    </>
  )
}
