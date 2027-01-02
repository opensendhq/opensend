import { DASHBOARD_SETTINGS_VIEW_IDS, DASHBOARD_SETTINGS_VIEW_PARAM } from '@/constants/dashboard'
import { useDashboardParams } from '@/hooks/use-dashboard-params'
import { portalBackToPayments } from '@/lib/dashboard-portal-return'
import { useEffect, useRef } from 'react'

export function useDashboardPortalReturn(): void {
  const { params, change } = useDashboardParams()
  const asked = useRef(false)

  useEffect(() => {
    if (asked.current) return
    asked.current = true
    if (!portalBackToPayments(Date.now()) || params.has(DASHBOARD_SETTINGS_VIEW_PARAM)) return
    change({ [DASHBOARD_SETTINGS_VIEW_PARAM]: DASHBOARD_SETTINGS_VIEW_IDS.PAYMENTS })
  }, [change, params])
}
