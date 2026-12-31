import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { DASHBOARD_PLAN_OVERDUE_KEY } from '@/constants/dashboard-settings'
import { useDashboardPortal } from '@/hooks/use-dashboard-portal'
import {
  dashboardPlanLeaves,
  planSwitchTitleOf,
  planSwitchViewOf,
} from '@/lib/dashboard-plan-switch'
import { dashboardFailed, dashboardFailureText } from '@/lib/dashboard-toasts'
import type { DashboardPlanSwitchProps } from '@/types/interfaces/dashboard-billing'
import { Warning } from '@phosphor-icons/react'
import { errorData } from '@repo/client/lib/query-errors'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { Notice } from '@repo/ui/components/notice'
import { PropertyList } from '@repo/ui/components/property-list'
import { Spinner } from '@repo/ui/components/spinner'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { useRetained } from '@repo/ui/hooks/use-retained'
import { toast } from '@repo/ui/lib/toast'
import { skipToken, useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardPlanSwitch({
  workspace,
  choice,
  onClose,
  onDone,
}: DashboardPlanSwitchProps) {
  const api = useDashboard()
  const portal = useDashboardPortal()
  const shown = useRetained(choice)
  const [openedAt, setOpenedAt] = useState(0)
  useResetOnOpen(choice !== null, () => setOpenedAt(Date.now()))
  const change = useQuery(
    api.billing.inspect.queryOptions(shown ?? skipToken, {
      enabled: choice !== null,
      refetchInterval: DASHBOARD_LIVE_MS.SLOW,
      staleTime: 0,
      gcTime: 0,
    }),
  )
  const refusal = errorData(change.error)?.messageKey
  const answer = change.dataUpdatedAt >= openedAt && !refusal ? change.data : undefined
  const view = shown && answer ? planSwitchViewOf(workspace, shown, answer) : null
  const failed = change.isError && change.errorUpdatedAt >= openedAt && !view
  const edit = useMutation(
    api.billing.edit.mutationOptions({
      onSuccess: (made) => {
        if (shown) {
          const { title, description } = planSwitchViewOf(workspace, shown, made).done
          toast.success(title, { description })
        }
        onDone()
      },
      onError: (error) => {
        dashboardFailed(m['dashboard.planSwitch.notChanged']())(error)
        void change.refetch()
      },
    }),
  )
  const overdue = refusal === DASHBOARD_PLAN_OVERDUE_KEY

  return (
    <Dialog
      open={choice !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      {shown ? (
        <DialogContent
          frameTitle={m['dashboard.planSwitch.frame']()}
          onFormSubmit={() => {
            if (answer && !edit.isPending) {
              edit.mutate({ ...shown, dueCents: answer.dueCents })
            }
          }}
          frameActions={
            <>
              <DialogClose asChild>
                <Button type="button" variant="ghost" disabled={edit.isPending}>
                  {view?.dismiss ?? m['common.actions.close']()}
                </Button>
              </DialogClose>
              {view ? (
                <Button
                  type="submit"
                  defaultAction
                  variant={dashboardPlanLeaves(shown) ? 'destructive' : 'default'}
                  data-demo="plan-switch"
                  disabled={edit.isPending}
                  isLoading={edit.isPending}
                >
                  <AnimatedNumber value={view.action} />
                </Button>
              ) : null}
            </>
          }
        >
          <DialogHeader>
            <DialogTitle>{planSwitchTitleOf(workspace, shown)}</DialogTitle>
            <DialogDescription asChild>
              <div className="flex flex-col gap-2">
                {view?.lines.map((line) => <p key={line}>{line}</p>)}
                {!view && !failed ? (
                  <p className="flex items-center gap-2">
                    <Spinner className="size-3.5" />
                    {m['dashboard.planSwitch.working']()}
                  </p>
                ) : null}
              </div>
            </DialogDescription>
          </DialogHeader>
          {view && view.amounts.length > 0 ? <PropertyList items={view.amounts} columns={2} /> : null}
          {failed ? (
            <Notice tone="bad" icon={Warning}>
              <span className="min-w-0 flex-1 basis-60">{dashboardFailureText(change.error)}</span>
              {overdue ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={portal.isPending}
                  onClick={() => portal.mutate({})}
                >
                  {m['dashboard.settingsBilling.manageBilling']()}
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={change.isFetching}
                  onClick={() => void change.refetch()}
                >
                  {m['dashboard.planSwitch.tryAgain']()}
                </Button>
              )}
            </Notice>
          ) : null}
        </DialogContent>
      ) : null}
    </Dialog>
  )
}
