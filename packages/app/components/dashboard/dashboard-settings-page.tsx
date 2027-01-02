import { DashboardSettingsFrame } from '@/components/dashboard/dashboard-settings-frame'
import { useDashboardSettingsPage } from '@/hooks/use-dashboard-settings-page'
import type { DashboardSettingsPageProps } from '@/types/interfaces/dashboard'

export function DashboardSettingsPage(props: DashboardSettingsPageProps) {
  return <DashboardSettingsFrame place={useDashboardSettingsPage()} {...props} />
}
