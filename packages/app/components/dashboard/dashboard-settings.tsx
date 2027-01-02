import {
  DASHBOARD_SETTINGS_SCREENS,
  DASHBOARD_SETTINGS_WARM_LOADS,
} from '@/constants/dashboard-settings-screens'
import { DashboardPanelLoading } from '@/components/dashboard/dashboard-panel-loading'
import { DashboardSettingsPage } from '@/components/dashboard/dashboard-settings-page'
import { useDashboardSettingsPage } from '@/hooks/use-dashboard-settings-page'
import { useWarmChunks } from '@repo/ui/hooks/use-warm-chunks'
import { Suspense } from 'react'

export function DashboardSettings() {
  const { entry } = useDashboardSettingsPage()

  useWarmChunks(DASHBOARD_SETTINGS_WARM_LOADS)

  if (!entry) return null

  const Screen = DASHBOARD_SETTINGS_SCREENS[entry.id]

  return (
    <Suspense
      key={entry.id}
      fallback={
        <DashboardSettingsPage>
          <DashboardPanelLoading />
        </DashboardSettingsPage>
      }
    >
      <Screen />
    </Suspense>
  )
}
