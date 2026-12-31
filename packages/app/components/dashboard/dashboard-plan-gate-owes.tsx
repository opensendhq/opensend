import {
  DASHBOARD_PLAN_GATE_HOLD_ACTION,
  DASHBOARD_PLAN_GATE_OWES_WAIT,
} from '@/constants/dashboard-workspace-copy'
import { useDashboardPortal } from '@/hooks/use-dashboard-portal'
import { Button } from '@repo/ui/components/button'

export function DashboardPlanGateOwes() {
  const portal = useDashboardPortal()

  return (
    <div className="flex flex-col gap-4" data-demo="plan-gate-owes">
      <Button type="button" isLoading={portal.isPending} onClick={() => portal.mutate({})}>
        {DASHBOARD_PLAN_GATE_HOLD_ACTION()}
      </Button>
      <p className="text-muted-foreground text-xs">{DASHBOARD_PLAN_GATE_OWES_WAIT()}</p>
    </div>
  )
}
