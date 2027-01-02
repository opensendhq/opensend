import { DASHBOARD_BILLING_WATCH_MS, DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardParams } from '@/hooks/use-dashboard-params'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardPlanPays } from '@/lib/dashboard-plan-switch'
import { DASHBOARD_BILLING_BOUGHT_PARAM } from '@repo/api/constants/dashboard-plans'
import { useEffect, useState } from 'react'

export function useDashboardBoughtPlan(): boolean {
  const { params, change } = useDashboardParams()
  const [until] = useState(() => Date.now() + DASHBOARD_BILLING_WATCH_MS)
  const written = params.has(DASHBOARD_BILLING_BOUGHT_PARAM)
  const [seen, setSeen] = useState(written)
  const [over, setOver] = useState(false)
  const bought = !over && (written || seen)
  const workspace = useDashboardWorkspace(
    bought ? DASHBOARD_LIVE_MS.FAST : DASHBOARD_LIVE_MS.STEADY,
  ).data
  const arrived = workspace ? dashboardPlanPays(workspace) : false

  if (written && !seen) setSeen(true)

  useEffect(() => {
    if (!bought) return
    const left = arrived ? 0 : Math.max(0, until - Date.now())
    const timer = setTimeout(() => {
      setOver(true)
      if (written) change({ [DASHBOARD_BILLING_BOUGHT_PARAM]: '' })
    }, left)
    return () => clearTimeout(timer)
  }, [arrived, bought, change, until, written])

  return bought
}
