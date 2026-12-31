import { DashboardPlanSwitch } from '@/components/dashboard/dashboard-plan-switch'
import { DASHBOARD_PLAN_LEAVING } from '@/constants/dashboard-settings'
import {
  DASHBOARD_PLAN_GATE_HOLD_ACTION,
  DASHBOARD_PLAN_GATE_WAIT,
} from '@/constants/dashboard-workspace-copy'
import { useDashboardPortal } from '@/hooks/use-dashboard-portal'
import type { DashboardPlanChoice } from '@/types/interfaces/dashboard-billing'
import type { DashboardPlanGateHoldProps } from '@/types/interfaces/dashboard-workspace'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardPlanGateHold({ workspace }: DashboardPlanGateHoldProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const portal = useDashboardPortal()
  const [choice, setChoice] = useState<DashboardPlanChoice | null>(null)

  return (
    <div className="flex flex-col gap-4" data-demo="plan-gate-hold">
      <Button type="button" isLoading={portal.isPending} onClick={() => portal.mutate({})}>
        {DASHBOARD_PLAN_GATE_HOLD_ACTION()}
      </Button>
      <Button type="button" variant="outline" onClick={() => setChoice(DASHBOARD_PLAN_LEAVING)}>
        {m['dashboard.planSwitch.leaveAction']()}
      </Button>
      <p className="text-muted-foreground text-xs">{DASHBOARD_PLAN_GATE_WAIT()}</p>
      <DashboardPlanSwitch
        workspace={workspace}
        choice={choice}
        onClose={() => setChoice(null)}
        onDone={() => {
          setChoice(null)
          void queryClient.invalidateQueries(api.workspace.get.pathFilter())
        }}
      />
    </div>
  )
}
