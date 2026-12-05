import { DASHBOARD_SETTINGS_TAB_PARAM } from '@/constants/dashboard'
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
      title="Settings"
      description="Usage, billing, team and workspace options."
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
