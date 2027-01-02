import { dashboardLongDay } from '@/lib/dashboard-format'
import { dashboardPlanPays, planPeriodAction } from '@/lib/dashboard-plan-switch'
import { planSoldBy } from '@/lib/dashboard-prices'
import {
  homepageMoney,
  homepagePlanCaption,
  homepagePlanCardLines,
  homepagePlanOther,
} from '@/lib/homepage-pricing'
import type { DashboardPlanCard } from '@/types/interfaces/dashboard-billing'
import type { DashboardPlanCardDeed } from '@/types/types/dashboard-billing'
import type { DashboardApiWorkspace, DashboardApiPlan } from '@/types/types/dashboard-api'
import { DASHBOARD_PLAN_ORDER, dashboardPlanMonthlyCents } from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS, DASHBOARD_PLAN_IDS } from '@repo/api/constants/dashboard-sets'
import type { DashboardBillingInterval, DashboardPlanId } from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'

const rankOf = (id: string): number => {
  const rank = DASHBOARD_PLAN_ORDER.findIndex((one) => one === id)
  return rank < 0 ? DASHBOARD_PLAN_ORDER.length : rank
}

const plannedDayOf = (
  { plan }: DashboardApiWorkspace,
  id: DashboardPlanId,
  interval: DashboardBillingInterval,
): string | null => {
  const { endsAt, next } = plan
  if (endsAt) return id === DASHBOARD_PLAN_IDS.FREE ? endsAt : null
  return next?.id === id && next.interval === interval ? next.startsAt : null
}

const heldDeedOf = (
  { plan }: DashboardApiWorkspace,
  offer: DashboardApiPlan,
  interval: DashboardBillingInterval,
): DashboardPlanCardDeed => {
  const choice = { planId: offer.id, interval }
  const held = plan.interval ?? interval
  if (held !== interval && planSoldBy(offer, interval)) {
    return { action: planPeriodAction(interval), choice }
  }
  return held === interval && plan.interval && (plan.endsAt ?? plan.next)
    ? { action: m['dashboard.planSwitch.keepAction']({ name: plan.name }), choice }
    : { action: m['dashboard.settingsBilling.yourPlan'](), choice: null }
}

const deedOf = (
  workspace: DashboardApiWorkspace,
  offer: DashboardApiPlan,
  interval: DashboardBillingInterval,
): DashboardPlanCardDeed => {
  const { id, name } = offer
  const { plan } = workspace
  if (plannedDayOf(workspace, id, interval)) {
    return { action: m['dashboard.settingsBilling.planned'](), choice: null }
  }
  if (id === plan.id) return heldDeedOf(workspace, offer, interval)
  if (id === DASHBOARD_PLAN_IDS.FREE) {
    return {
      action: m['dashboard.planSwitch.leaveAction'](),
      choice: { planId: id, interval: plan.interval ?? DASHBOARD_BILLING_INTERVALS.MONTH },
    }
  }
  return {
    action:
      rankOf(id) > rankOf(plan.id)
        ? m['dashboard.settingsBilling.upgradeTo']({ name })
        : m['dashboard.settingsBilling.switchTo']({ name }),
    choice: { planId: id, interval },
  }
}

const badgeOf = (
  workspace: DashboardApiWorkspace,
  id: DashboardPlanId,
  interval: DashboardBillingInterval,
): string | null => {
  const day = plannedDayOf(workspace, id, interval)
  if (day) return m['dashboard.settingsBilling.startsOn']({ day: dashboardLongDay(day) })
  return id === workspace.plan.id ? m['dashboard.settingsBilling.currentPlan']() : null
}

const primaryOf = (held: string, plans: DashboardApiPlan[]): string | undefined =>
  plans.find(({ id }) => rankOf(id) > rankOf(held))?.id

export const dashboardPlanCardsOf = (
  workspace: DashboardApiWorkspace,
  plans: DashboardApiPlan[],
  interval: DashboardBillingInterval,
): DashboardPlanCard[] => {
  const { id: held } = workspace.plan
  const shown = plans.filter(
    (plan) =>
      plan.id === held ||
      (plan.id === DASHBOARD_PLAN_IDS.FREE && dashboardPlanPays(workspace)) ||
      planSoldBy(plan, interval),
  )
  const primary = primaryOf(held, shown)
  return shown.map((plan) => ({
    id: plan.id,
    name: plan.name,
    price: homepageMoney(dashboardPlanMonthlyCents(plan, interval)),
    caption:
      plan.id === DASHBOARD_PLAN_IDS.FREE
        ? m['dashboard.settingsBilling.perMonth']()
        : homepagePlanCaption(plan, interval),
    other: homepagePlanOther(plan, interval),
    lines: homepagePlanCardLines(plan),
    badge: badgeOf(workspace, plan.id, interval),
    primary: plan.id === primary,
    ...deedOf(workspace, plan, interval),
  }))
}
