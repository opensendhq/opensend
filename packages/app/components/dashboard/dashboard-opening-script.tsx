import { DashboardOpeningPlanContext } from '@/lib/dashboard-opening-plan-context'
import { dashboardOpeningScriptOf } from '@/lib/dashboard-opening-script'
import { useContext } from 'react'

export function DashboardOpeningScript() {
  const plan = useContext(DashboardOpeningPlanContext)
  const script = import.meta.env.SSR && plan ? dashboardOpeningScriptOf(plan) : ''

  return <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: script }} />
}
