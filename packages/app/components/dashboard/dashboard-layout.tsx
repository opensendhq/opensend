import { DashboardFrame } from '@/components/dashboard/dashboard-frame'
import { DashboardProvider } from '@repo/client/providers/dashboard-provider'

export function DashboardLayout() {
  return (
    <DashboardProvider>
      <DashboardFrame />
    </DashboardProvider>
  )
}
