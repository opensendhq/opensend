import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import {
  DASHBOARD_DELIVERY_COLUMNS,
  DASHBOARD_DELIVERY_EMPTY,
  DASHBOARD_DELIVERY_LIMIT,
} from '@/constants/dashboard-lists'
import {
  DASHBOARD_WEBHOOK_DELIVERIES_CLOSE,
  DASHBOARD_WEBHOOK_DELIVERIES_TITLE,
} from '@/constants/dashboard-webhook-copy'
import type { DashboardWebhookDeliveriesProps } from '@/types/interfaces/dashboard-lists'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { DataTable } from '@repo/ui/components/data-table'
import { deliveryRowOf } from '@/lib/dashboard-rows'
import { Button } from '@repo/ui/components/button'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

export function DashboardWebhookDeliveries({ webhook, onClose }: DashboardWebhookDeliveriesProps) {
  const deliveryColumns = useMemo(() => DASHBOARD_DELIVERY_COLUMNS(), [])
  const deliveryEmpty = useMemo(() => DASHBOARD_DELIVERY_EMPTY(), [])
  const api = useDashboard()
  const list = useQuery(
    api.webhooks.deliveries.queryOptions(
      { id: webhook?.id ?? '', limit: DASHBOARD_DELIVERY_LIMIT },
      { enabled: webhook !== null, refetchInterval: DASHBOARD_LIVE_MS.STEADY },
    ),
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
