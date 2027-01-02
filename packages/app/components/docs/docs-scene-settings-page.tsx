import { DashboardSettingsFrame } from '@/components/dashboard/dashboard-settings-frame'
import { dashboardSettingsTabOf } from '@/constants/dashboard-settings-tabs'
import { DOCS_SCENE_PAGE_CLASS } from '@/constants/docs-scenes'
import { dashboardSettingsPlaceOf } from '@/lib/dashboard-settings-place'
import type { DocsSceneSettingsPageProps } from '@/types/interfaces/docs'

export function DocsSceneSettingsPage({ tab, view, ...props }: DocsSceneSettingsPageProps) {
  return (
    <DashboardSettingsFrame
      place={dashboardSettingsPlaceOf(dashboardSettingsTabOf(tab), view)}
      className={DOCS_SCENE_PAGE_CLASS}
      {...props}
    />
  )
}
