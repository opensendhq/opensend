import {
  DASHBOARD_WEBHOOK_DELIVERIES_CLOSE,
  DASHBOARD_WEBHOOK_DELIVERIES_TITLE,
  DASHBOARD_WEBHOOK_REDELIVER,
  dashboardDeliveryActionsLabel,
} from '@/constants/dashboard-webhook-copy'
import {
  DASHBOARD_DELIVERY_COLUMNS,
  DASHBOARD_DELIVERY_EMPTY,
  DASHBOARD_DELIVERY_LIMIT,
} from '@/constants/dashboard-webhook-lists'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import type {
  DashboardDeliveryRow,
  DashboardWebhookDeliveriesProps,
} from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_DELIVERY_STATES } from '@repo/api/constants/dashboard-sets'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useMutation, useQuery } from '@tanstack/react-query'
import { deliveryRowOf } from '@/lib/dashboard-webhook-rows'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { ArrowClockwise } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { toast } from '@repo/ui/lib/toast'
import { useMemo } from 'react'

export function DashboardWebhookDeliveries({ webhook, onClose }: DashboardWebhookDeliveriesProps) {
  const deliveryEmpty = useMemo(() => DASHBOARD_DELIVERY_EMPTY(), [])
  const api = useDashboard()
  const list = useQuery(
    api.webhooks.deliveries.queryOptions(
      { id: webhook?.id ?? '', limit: DASHBOARD_DELIVERY_LIMIT },
      { enabled: webhook !== null, refetchInterval: DASHBOARD_LIVE_MS.STEADY },
    ),
  )
  const { mutate: redeliver } = useMutation(
    api.webhooks.redeliver.mutationOptions({
      onSuccess: (delivery) => {
        void list.refetch()
        if (delivery.state === DASHBOARD_DELIVERY_STATES.DELIVERED) {
          toast.success(m['dashboard.webhooks.eventRedelivered'](), {
            description: m['dashboard.webhooks.theEndpointAnswered']({ status: delivery.status }),
          })
          return
        }
        toast.error(m['dashboard.webhooks.eventNotRedelivered'](), {
          description: delivery.status
            ? m['dashboard.webhooks.theEndpointAnswered2']({ status: delivery.status })
            : m['dashboard.webhooks.theEndpointDidNot'](),
        })
      },
      onError: dashboardFailed(m['dashboard.webhooks.eventRedeliverFailed']()),
    }),
  )
  const hookId = webhook?.id ?? ''
  const deliveryColumns = useMemo(
    () => [
      ...DASHBOARD_DELIVERY_COLUMNS(),
      dashboardActionsColumn<DashboardDeliveryRow>((row) => (
        <DashboardRowMenu
          label={dashboardDeliveryActionsLabel(row.event)}
          actions={[
            {
              id: 'redeliver',
              label: DASHBOARD_WEBHOOK_REDELIVER(),
              icon: ArrowClockwise,
              onSelect: () => redeliver({ id: hookId, deliveryId: row.id }),
            },
          ]}
        />
      )),
    ],
    [hookId, redeliver],
  )

  return (
    <Dialog
      open={webhook !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        frameTitle={DASHBOARD_WEBHOOK_DELIVERIES_TITLE()}
        className="sm:max-w-2xl"
        frameActions={
          <DialogClose asChild>
            <Button type="button" variant="ghost">
              {DASHBOARD_WEBHOOK_DELIVERIES_CLOSE()}
            </Button>
          </DialogClose>
        }
      >
        <DialogHeader>
          <DialogTitle>{DASHBOARD_WEBHOOK_DELIVERIES_TITLE()}</DialogTitle>
          <DialogDescription>{webhook?.url ?? ''}</DialogDescription>
        </DialogHeader>
        <div data-demo="webhook-deliveries">
          <DataTable
            items={list.data?.data.map(deliveryRowOf)}
            columns={deliveryColumns}
            itemKey={(row) => row.id}
            isLoading={list.isPending}
            isError={list.isError}
            onRetry={() => void list.refetch()}
            empty={deliveryEmpty}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
