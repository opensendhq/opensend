import { DashboardForwardAddress } from '@/components/dashboard/dashboard-forward-address'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DashboardInboxProfileProps } from '@/types/interfaces/dashboard-inboxes'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { Switch } from '@repo/ui/components/switch'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardInboxForwarding({ inbox, routeId }: DashboardInboxProfileProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const [stopping, setStopping] = useState(false)
  const address = inbox?.receivingAddress ?? null

  const save = useMutation(
    api.inboxes.update.mutationOptions({
      onSuccess: (next) => {
        queryClient.setQueryData(api.inboxes.get.queryKey({ id: routeId }), next)
        setStopping(false)
        toast.success(
          next.receivingAddress
            ? m['dashboard.inbox.forwardingOn']()
            : m['dashboard.inbox.forwardingOff'](),
          {
            description: next.receivingAddress
              ? m['dashboard.inbox.forwardingOnLine']()
              : m['dashboard.inbox.forwardingOffLine'](),
          },
        )
      },
      onError: dashboardFailed(m['dashboard.inbox.forwardingNotChanged']()),
    }),
  )

  return (
    <>
      <SettingsRow
        label={m['dashboard.inbox.forwarding']()}
        hint={
          inbox && address
            ? m['dashboard.inbox.forwardingHint']({ address: inbox.address })
            : m['dashboard.inbox.forwardingOffHint']()
        }
        action={
          <Switch
            aria-label={m['dashboard.inbox.forwarding']()}
            data-demo="inbox-forwarding"
            checked={address !== null}
            disabled={!inbox || save.isPending}
            onCheckedChange={(forwarding) => {
              if (!inbox) return
              if (forwarding) save.mutate({ id: inbox.id, forwarding })
              else setStopping(true)
            }}
          />
        }
      >
        {address ? <DashboardForwardAddress address={address} className="max-w-lg" /> : null}
      </SettingsRow>
      <DashboardRemoveDialog
        open={stopping}
        onOpenChange={setStopping}
        title={m['dashboard.inbox.forwardingStopTitle']()}
        description={m['dashboard.inbox.forwardingStopLine']()}
        actionLabel={m['dashboard.inbox.forwardingStop']()}
        busy={save.isPending}
        onConfirm={() => {
          if (inbox) save.mutate({ id: inbox.id, forwarding: false })
        }}
      />
    </>
  )
}
