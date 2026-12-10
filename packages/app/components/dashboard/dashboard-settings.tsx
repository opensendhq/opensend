import { DASHBOARD_SCREENS, DASHBOARD_SETTINGS_TAB_PARAM } from '@/constants/dashboard'
import { DASHBOARD_SETTINGS_DESCRIPTION } from '@/constants/dashboard-list-copy'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { dashboardSettingsTabItems } from '@/constants/dashboard-settings-tabs'
import { useDashboardSettingsTabs } from '@/hooks/use-dashboard-settings-tabs'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { useSearchParams } from 'react-router'

export function DashboardSettings() {
  const [params] = useSearchParams()
  const tabs = useDashboardSettingsTabs()
  const requested = params.get(DASHBOARD_SETTINGS_TAB_PARAM)
  const entry = tabs.find((tab) => tab.id === requested) ?? tabs[0]

  if (!entry) return null

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.SETTINGS]}
      description={DASHBOARD_SETTINGS_DESCRIPTION}
    >
      <PageTabs
        aria-label="Settings"
        value={entry.id}
        items={dashboardSettingsTabItems(tabs)}
      >
        <TabsContent key={entry.id} value={entry.id} className="mt-6">
          <entry.Component />
        </TabsContent>
      </PageTabs>
    </ShellPage>
  )
}
