import { DashboardSignInFrame } from '@/components/dashboard/dashboard-sign-in-frame'
import {
  DASHBOARD_WORKSPACE_ARRIVING_DESCRIPTION,
  DASHBOARD_WORKSPACE_ARRIVING_LATER,
  DASHBOARD_WORKSPACE_ARRIVING_TITLE,
  DASHBOARD_WORKSPACE_ARRIVING_WAIT,
  dashboardWorkspaceArrivingLeave,
} from '@/constants/dashboard-workspace-copy'
import type { DashboardWorkspaceArrivingProps } from '@/types/interfaces/dashboard-workspace'
import { Button } from '@repo/ui/components/button'
import { Spinner } from '@repo/ui/components/spinner'

export function DashboardWorkspaceArriving({ current, onLeave }: DashboardWorkspaceArrivingProps) {
  return (
    <DashboardSignInFrame
      title={DASHBOARD_WORKSPACE_ARRIVING_TITLE()}
      description={DASHBOARD_WORKSPACE_ARRIVING_DESCRIPTION()}
    >
      <div className="flex flex-col gap-4" data-demo="workspace-arriving">
        <p role="status" className="text-muted-foreground flex items-center gap-2 text-sm">
          <Spinner size={16} />
          {DASHBOARD_WORKSPACE_ARRIVING_WAIT()}
        </p>
        <Button type="button" variant="outline" onClick={onLeave}>
          {dashboardWorkspaceArrivingLeave(current)}
        </Button>
        <p className="text-muted-foreground text-xs">{DASHBOARD_WORKSPACE_ARRIVING_LATER()}</p>
      </div>
    </DashboardSignInFrame>
  )
}
