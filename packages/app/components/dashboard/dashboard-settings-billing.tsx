import { DashboardSettingsBillingPayments } from '@/components/dashboard/dashboard-settings-billing-payments'
import { DashboardSettingsBillingPlan } from '@/components/dashboard/dashboard-settings-billing-plan'
import { DashboardSettingsPage } from '@/components/dashboard/dashboard-settings-page'
import { useDashboardSettingsPage } from '@/hooks/use-dashboard-settings-page'
import { useDashboardPortalReturn } from '@/hooks/use-dashboard-portal-return'
import { useDashboardBilling } from '@/hooks/use-dashboard-billing'
import { DASHBOARD_SETTINGS_VIEW_IDS } from '@/constants/dashboard'

export function DashboardSettingsBilling() {
  const { view } = useDashboardSettingsPage()
  const billing = useDashboardBilling()

  useDashboardPortalReturn()

  return (
    <DashboardSettingsPage>
      {view === DASHBOARD_SETTINGS_VIEW_IDS.PAYMENTS ? (
        <DashboardSettingsBillingPayments billing={billing} />
      ) : (
        <DashboardSettingsBillingPlan billing={billing} />
      )}
    </DashboardSettingsPage>
  )
}
