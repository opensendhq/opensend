import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { DASHBOARD_SERVICE_IDS, DASHBOARD_SERVICE_STATES } from '@repo/api/constants/dashboard-sets'

export function useDashboardWriting(): boolean | undefined {
  const workspace = useDashboardWorkspace()
  const model = workspace.data?.services.find(({ id }) => id === DASHBOARD_SERVICE_IDS.ASSISTANT)
  return model ? model.state !== DASHBOARD_SERVICE_STATES.OFF : undefined
}
