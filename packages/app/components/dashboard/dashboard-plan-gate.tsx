import {
  DASHBOARD_PLAN_GATE_CLOSE,
  DASHBOARD_PLAN_GATE_CLOSE_DESCRIPTION,
  DASHBOARD_PLAN_GATE_CLOSED_LINE,
  DASHBOARD_PLAN_GATE_CLOSED_TITLE,
  DASHBOARD_PLAN_GATE_MEMBER,
  DASHBOARD_PLAN_GATE_NOT_CLOSED,
  DASHBOARD_PLAN_GATE_NOT_OPENED,
  DASHBOARD_PLAN_GATE_OTHERS,
  DASHBOARD_PLAN_GATE_WAIT,
  DASHBOARD_WORKSPACE_PAY_ACTION,
  dashboardPlanGateCloseTitle,
  dashboardPlanGateTitle,
} from '@/constants/dashboard-workspace-copy'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_MEMBER_ROLES,
} from '@repo/api/constants/dashboard-sets'
import type {
  DashboardBillingInterval,
  DashboardPlanId,
} from '@repo/api/types/types/dashboard-sets'
import { DashboardPlanGateHold } from '@/components/dashboard/dashboard-plan-gate-hold'
import { DashboardPlanGateOwes } from '@/components/dashboard/dashboard-plan-gate-owes'
import { DashboardWorkspacePlan } from '@/components/dashboard/dashboard-workspace-plan'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardSignInFrame } from '@/components/dashboard/dashboard-sign-in-frame'
import type { DashboardPlanGateProps } from '@/types/interfaces/dashboard-workspace'
import { DASHBOARD_PLAN_GATE_POLL_MS } from '@/constants/dashboard-workspace-switch'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_SIGN_IN_ENTER_KEY } from '@/constants/dashboard-sign-in'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { askForNewWorkspace } from '@/lib/dashboard-workspace-change'
import { planGateWordsOf } from '@/lib/dashboard-plan-gate'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Button } from '@repo/ui/components/button'
import { Kbd } from '@repo/ui/components/kbd'
import { useEffect, useState } from 'react'
import { toast } from '@repo/ui/lib/toast'

export function DashboardPlanGate({ workspace }: DashboardPlanGateProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const [planId, setPlan] = useState<DashboardPlanId | null>(null)
  const [interval, setInterval] = useState<DashboardBillingInterval>(
    DASHBOARD_BILLING_INTERVALS.MONTH,
  )
  const [closing, setClosing] = useState(false)
  const account = useQuery(api.account.get.queryOptions({})).data
  useQuery(api.workspace.get.queryOptions({}, { refetchInterval: DASHBOARD_PLAN_GATE_POLL_MS }))
  const owner =
    workspace.viewer.kind === DASHBOARD_ACTOR_KINDS.SESSION &&
    workspace.viewer.role === DASHBOARD_MEMBER_ROLES.OWNER
  const others = (account?.workspaces ?? []).filter((entry) => entry.id !== workspace.id)
  const held = owner ? workspace.plan.onHold : null
  const owes = owner && !held && workspace.plan.owes
  const { title, description } = owner
    ? planGateWordsOf(workspace)
    : {
        title: dashboardPlanGateTitle(workspace.name),
        description: DASHBOARD_PLAN_GATE_MEMBER(),
      }

  const checkout = useMutation(
    api.billing.checkout.mutationOptions({
      onSuccess: (answer) => window.location.assign(answer.url),
      onError: dashboardFailed(DASHBOARD_PLAN_GATE_NOT_OPENED()),
    }),
  )

  const close = useMutation(
    api.workspace.close.mutationOptions({
      onSuccess: () => {
        setClosing(false)
        chooseWorkspace(null)
        askForNewWorkspace(queryClient)
        toast.success(DASHBOARD_PLAN_GATE_CLOSED_TITLE(), {
          description: DASHBOARD_PLAN_GATE_CLOSED_LINE(),
        })
      },
      onError: dashboardFailed(DASHBOARD_PLAN_GATE_NOT_CLOSED()),
    }),
  )

  const open = (id: string) => {
    chooseWorkspace(id)
    askForNewWorkspace(queryClient)
  }

  useEffect(
    () => () => {
      void queryClient.invalidateQueries(api.account.get.pathFilter())
    },
    [api, queryClient],
  )

  return (
    <DashboardSignInFrame title={title} description={description}>
      {held ? <DashboardPlanGateHold workspace={workspace} /> : null}
      {owes ? <DashboardPlanGateOwes /> : null}
      {owner && !held && !owes ? (
        <form
          noValidate
          className="flex flex-col gap-4"
          data-demo="plan-gate"
          onSubmit={(event) => {
            event.preventDefault()
            if (!planId || checkout.isPending) return
            checkout.mutate({ planId, interval })
          }}
        >
          <DashboardWorkspacePlan
            planId={planId}
            interval={interval}
            disabled={checkout.isPending}
            onPlan={setPlan}
            onInterval={setInterval}
          />
          <Button
            type="submit"
            data-demo="plan-gate-submit"
            disabled={!planId}
            isLoading={checkout.isPending}
          >
            {DASHBOARD_WORKSPACE_PAY_ACTION()}
            <Kbd
              aria-hidden
              keys={DASHBOARD_SIGN_IN_ENTER_KEY}
              tone="inverted"
              className="hidden sm:inline-flex"
            />
          </Button>
          <p className="text-muted-foreground text-xs">{DASHBOARD_PLAN_GATE_WAIT()}</p>
        </form>
      ) : null}
      <div className="flex flex-col gap-2">
        {others.length > 0 ? (
          <p className="text-muted-foreground text-xs">{DASHBOARD_PLAN_GATE_OTHERS()}</p>
        ) : null}
        {others.map((entry) => (
          <Button key={entry.id} type="button" variant="outline" onClick={() => open(entry.id)}>
            {entry.name}
          </Button>
        ))}
        {owner && !held ? (
          <Button type="button" variant="ghost" onClick={() => setClosing(true)}>
            {DASHBOARD_PLAN_GATE_CLOSE()}
          </Button>
        ) : null}
      </div>
      <DashboardRemoveDialog
        open={closing}
        onOpenChange={setClosing}
        title={dashboardPlanGateCloseTitle(workspace.name)}
        description={DASHBOARD_PLAN_GATE_CLOSE_DESCRIPTION()}
        actionLabel={DASHBOARD_PLAN_GATE_CLOSE()}
        confirmWord={workspace.name}
        busy={close.isPending}
        onConfirm={() => close.mutate({ confirm: workspace.name })}
      />
    </DashboardSignInFrame>
  )
}
