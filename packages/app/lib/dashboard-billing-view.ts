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
  if (connected === null && failed) return m['dashboard.settingsBilling.plansNotLoaded']()
  if (pays) return m['dashboard.settingsBilling.youSeeTheCost']()
  return connected
    ? m['dashboard.settingsBilling.plansChangeOnThe']()
    : DASHBOARD_LOADING_TITLE()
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
  const owes = workspace?.plan.owes === true
  const managed = pays || owes || (invoices?.data.length ?? 0) > 0
  const works = manages && connected !== false
  const arriving = bought && manages && !pays
  const waits = Boolean(workspace?.plan.onHold) || owes
  const sold = plans?.data.some((plan) => plan.sold || plan.soldYearly) ?? false
  const paperwork = connected !== false && managed
  const known = connected !== null && invoices !== undefined
  const offers = works && sold && !arriving && !waits
  return {
    connected,
    pays,
    arriving,
    changes: works && pays,
    managed: works && managed,
    offers,
    lists: !offers && (connected !== null || failed || !manages),
    retry: failed && connected === null && manages,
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
