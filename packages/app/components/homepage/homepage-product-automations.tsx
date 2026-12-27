import { SiteAutomationsFlow } from '@/components/site/pages/site-automations-flow'
import { SiteAutomationsRun } from '@/components/site/pages/site-automations-run'
import { DASHBOARD_AUTOMATION_STARTER_IDS } from '@/constants/dashboard-automation-starter-ids'

export function HomepageProductAutomations() {
  return (
    <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <SiteAutomationsFlow starter={DASHBOARD_AUTOMATION_STARTER_IDS.WELCOME} />
      <SiteAutomationsRun />
    </div>
  )
}
