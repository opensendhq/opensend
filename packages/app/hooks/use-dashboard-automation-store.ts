import type { DashboardEditorStore } from '@/types/types/dashboard-automation-editor'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQueryClient } from '@tanstack/react-query'

export function useDashboardAutomationStore(id: string): DashboardEditorStore {
  const api = useDashboard()
  const queryClient = useQueryClient()

  return (automation) => {
    void queryClient.cancelQueries(api.automations.get.queryFilter({ id }))
    queryClient.setQueryData(api.automations.get.queryKey({ id }), automation)
    void queryClient.invalidateQueries(api.automations.list.queryFilter())
  }
}
