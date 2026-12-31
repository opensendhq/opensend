import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import { dashboardManages } from '@/lib/dashboard-plan-state'
import { dashboardPlanPays } from '@/lib/dashboard-plan-switch'
import type { DashboardBillingFacts, DashboardBillingView } from '@/types/interfaces/dashboard-billing'
import { m } from '@repo/messages/paraglide/messages'

const changesLineOf = (
  connected: boolean | null,
  failed: boolean,
  manages: boolean,
  pays: boolean,
): string => {
  if (connected === false) return m['dashboard.settingsBilling.changingPlansOpensOnce']()
  if (!manages) return m['dashboard.settingsBilling.ownerOrAdmin']()
  if (pays) return m['dashboard.settingsBilling.youSeeTheCost']()
  if (connected) return m['dashboard.settingsBilling.plansChangeOnThe']()
  return failed ? m['dashboard.settingsBilling.plansNotLoaded']() : DASHBOARD_LOADING_TITLE()
}

export const dashboardBillingViewOf = ({
  workspace,
  plans,
  invoices,
  failed,
  bought,
}: DashboardBillingFacts): DashboardBillingView => {
  const connected = plans?.connected ?? null
  const manages = workspace ? dashboardManages(workspace) : false
  const pays = workspace ? dashboardPlanPays(workspace) : false
  const managed = pays || (invoices?.data.length ?? 0) > 0
  const works = manages && connected !== false
  const arriving = bought && manages && !pays
  const waits = Boolean(workspace?.plan.onHold) || workspace?.plan.owes === true
  const sold = plans?.data.some((plan) => plan.sold || plan.soldYearly) ?? false
  const paperwork = connected !== false && managed
  const known = connected !== null && invoices !== undefined
  return {
    connected,
    pays,
    arriving,
    changes: works && pays,
    managed: works && managed,
    offers: works && sold && !arriving && !waits,
    retry: failed && connected === null && manages && !pays,
    line: workspace
      ? changesLineOf(connected, failed, manages, pays)
      : DASHBOARD_LOADING_TITLE(),
    card: paperwork
      ? m['dashboard.settingsBilling.paymentKept']()
      : known
        ? m['dashboard.settingsBilling.noCardOnFile']()
        : undefined,
  }
}
