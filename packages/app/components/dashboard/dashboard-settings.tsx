import {
  DASHBOARD_SETTINGS_DESCRIPTION,
  DASHBOARD_SETTINGS_SERVER_DESCRIPTION,
} from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_SCREENS,
  DASHBOARD_SETTINGS_TAB_IDS,
  DASHBOARD_SETTINGS_TAB_PARAM,
} from '@/constants/dashboard'
import {
  DASHBOARD_SETTINGS_SCREENS,
  DASHBOARD_SETTINGS_WARM_LOADS,
} from '@/constants/dashboard-settings-screens'
import { DashboardPanelLoading } from '@/components/dashboard/dashboard-panel-loading'
import { dashboardSettingsTabItems } from '@/constants/dashboard-settings-tabs'
import { useDashboardSettingsTabs } from '@/hooks/use-dashboard-settings-tabs'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { useWarmChunks } from '@repo/ui/hooks/use-warm-chunks'
import { m } from '@repo/messages/paraglide/messages'
import { useSearchParams } from 'react-router'
import { Suspense } from 'react'

export function DashboardSettings() {
  const [params] = useSearchParams()
  const tabs = useDashboardSettingsTabs()
  const requested = params.get(DASHBOARD_SETTINGS_TAB_PARAM)
  const entry = tabs.find((tab) => tab.id === requested) ?? tabs[0]

  useWarmChunks(DASHBOARD_SETTINGS_WARM_LOADS)

  if (!entry) return null

  const Screen = DASHBOARD_SETTINGS_SCREENS[entry.id]

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.SETTINGS]?.()}
      description={
        tabs.some((tab) => tab.id === DASHBOARD_SETTINGS_TAB_IDS.SERVER)
          ? DASHBOARD_SETTINGS_SERVER_DESCRIPTION()
          : DASHBOARD_SETTINGS_DESCRIPTION()
      }
    >
      <PageTabs
        aria-label={m['dashboard.settings.settings']()}
        value={entry.id}
        items={dashboardSettingsTabItems(tabs)}
      >
        <TabsContent key={entry.id} value={entry.id} className="mt-6">
          <Suspense fallback={<DashboardPanelLoading />}>
            <Screen />
          </Suspense>
        </TabsContent>
      </PageTabs>
    </ShellPage>
  )
}
