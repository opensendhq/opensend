import { DASHBOARD_PANEL_LOADING_LABEL } from '@/constants/dashboard-api-panel'
import { Spinner } from '@repo/ui/components/spinner'

export function DashboardPanelLoading() {
  return (
    <div
      role="status"
      aria-label={DASHBOARD_PANEL_LOADING_LABEL()}
      className="text-muted-foreground grid h-full min-h-40 place-items-center"
    >
      <Spinner />
    </div>
  )
}
