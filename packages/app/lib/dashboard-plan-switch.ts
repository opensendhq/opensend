import { DASHBOARD_CREATE_CANCEL } from '@/constants/dashboard-lists'
import {
  DASHBOARD_SETTINGS_INTERVAL_WORDS,
  dashboardSettingsCount,
} from '@/constants/dashboard-settings'
import { dashboardLongDay } from '@/lib/dashboard-format'
import {
  dashboardCentsText,
  dashboardPriceText,
  dashboardRateText,
  planSoldBy,
} from '@/lib/dashboard-prices'
import type {
  DashboardPlanChoice,
  DashboardPlanSwitchView,
} from '@/types/interfaces/dashboard-billing'
import type {
  DashboardApiPlan,
  DashboardApiPlanChange,
  DashboardApiWorkspace,
} from '@/types/types/dashboard-api'
import { DASHBOARD_PLANS, dashboardPlanEmails } from '@repo/api/constants/dashboard-plans'
import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_PLAN_IDS,
  DASHBOARD_PLAN_STARTS,
} from '@repo/api/constants/dashboard-sets'
import type { DashboardBillingInterval } from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

export const dashboardPlanPays = ({ plan }: DashboardApiWorkspace): boolean =>
  Boolean(plan.interval || plan.onHold)

export const dashboardPlanLeaves = ({ planId }: DashboardPlanChoice): boolean =>
  planId === DASHBOARD_PLAN_IDS.FREE

const heldNameOf = ({ plan }: DashboardApiWorkspace): string => plan.onHold?.name ?? plan.name

const undoneLines = ({ plan }: DashboardApiWorkspace): string[] => {
  const { endsAt, id, next } = plan
  if (endsAt) return [m['dashboard.planSwitch.undoesCancel']()]
  if (!next) return []
  return next.id === id
    ? [
        m['dashboard.planSwitch.undoesPeriod']({
          period: DASHBOARD_SETTINGS_INTERVAL_WORDS[next.interval](),
        }),
      ]
    : [m['dashboard.planSwitch.undoesMove']({ next: next.name })]
}

export const planPeriodAction = (interval: DashboardBillingInterval): string =>
  interval === DASHBOARD_BILLING_INTERVALS.YEAR
    ? m['dashboard.settingsBilling.payByYear']()
    : m['dashboard.settingsBilling.payByMonth']()

export const dashboardOffersOf = (
  workspace: DashboardApiWorkspace,
  plans: DashboardApiPlan[],
  interval: DashboardBillingInterval,
): DashboardApiPlan[] => {
  const { id, interval: held, next } = workspace.plan
  return plans.filter((plan) => {
    if (!planSoldBy(plan, interval)) return false
    if (plan.id === next?.id && next.interval === interval) return false
    return plan.id !== id || (held !== null && held !== interval)
  })
}

export const planSwitchTitleOf = (
  workspace: DashboardApiWorkspace,
  choice: DashboardPlanChoice,
): string => {
  if (dashboardPlanLeaves(choice)) {
    return m['dashboard.planSwitch.leave']({ name: heldNameOf(workspace) })
  }
  const { name } = DASHBOARD_PLANS[choice.planId]
  if (choice.planId !== workspace.plan.id) return m['dashboard.planSwitch.switchTo']({ name })
  if (choice.interval === workspace.plan.interval) return m['dashboard.planSwitch.keep']({ name })
  return choice.interval === DASHBOARD_BILLING_INTERVALS.YEAR
    ? m['dashboard.planSwitch.payByYear']({ name })
    : m['dashboard.planSwitch.payByMonth']({ name })
}

const leftView = (
  workspace: DashboardApiWorkspace,
  change: DashboardApiPlanChange,
): DashboardPlanSwitchView => {
  const name = heldNameOf(workspace)
  const day = dashboardLongDay(change.startsAt)
  const atOnce = change.starts === DASHBOARD_PLAN_STARTS.NOW
  const { extraEmailCents, owes } = workspace.plan
  const leftLine = owes
    ? m['dashboard.planSwitch.leftLineOwing']({ name, day })
    : m['dashboard.planSwitch.leftLine']({ name, day })
  return {
    lines: atOnce
      ? [m['dashboard.planSwitch.leavesNow'](), m['dashboard.planSwitch.leavesAfter']()]
      : [
          m['dashboard.planSwitch.leavesLater']({ name, day }),
          m['dashboard.planSwitch.leavesAfter'](),
          ...(extraEmailCents === null ? [] : [m['dashboard.planSwitch.leavesExtra']()]),
          ...undoneLines(workspace),
        ],
    amounts: [],
    action: m['dashboard.planSwitch.leaveAction'](),
    dismiss: m['dashboard.planSwitch.keepAction']({ name }),
    done: {
      title: m['dashboard.planSwitch.leftTitle'](),
      description: atOnce ? m['dashboard.planSwitch.endedLine']({ name }) : leftLine,
    },
  }
}

const calledOffLine = ({ plan }: DashboardApiWorkspace, day: string): string => {
  const { id, name, next, endsAt } = plan
  if (!next || endsAt) return m['dashboard.planSwitch.keptCancel']({ name, day })
  if (next.id !== id) return m['dashboard.planSwitch.keptMove']({ next: next.name, name, day })
  const interval = plan.interval ?? DASHBOARD_BILLING_INTERVALS.MONTH
  return m['dashboard.planSwitch.keptPeriod']({
    period: DASHBOARD_SETTINGS_INTERVAL_WORDS[interval](),
    name,
    day,
  })
}

const keptView = (workspace: DashboardApiWorkspace): DashboardPlanSwitchView => {
  const { name, paidUntil, endsAt, renewsAt } = workspace.plan
  const day = dashboardLongDay(paidUntil ?? endsAt ?? renewsAt)
  return {
    lines: [calledOffLine(workspace, day)],
    amounts: [],
    action: m['dashboard.planSwitch.keepAction']({ name }),
    dismiss: m['common.actions.close'](),
    done: {
      title: m['dashboard.planSwitch.keptTitle'](),
      description: m['dashboard.planSwitch.keptLine']({ name, day }),
    },
  }
}

const priceItemsOf = (
  { interval }: DashboardPlanChoice,
  { priceCents, extraEmailCents }: DashboardApiPlanChange,
): PropertyListItem[] => [
  {
    id: 'price',
    label: m['dashboard.planSwitch.price'](),
    value: dashboardPriceText(priceCents, interval),
  },
  {
    id: 'past',
    label: m['dashboard.planSwitch.pastTheLimits'](),
    value:
      extraEmailCents === null
        ? m['dashboard.planSwitch.sendingStops']()
        : dashboardRateText(extraEmailCents),
  },
]

const countLines = (
  { plan }: DashboardApiWorkspace,
  { planId }: DashboardPlanChoice,
  { extraEmailCents }: DashboardApiPlanChange,
): string[] =>
  planId === plan.id || extraEmailCents === null
    ? []
    : [
        m['dashboard.planSwitch.countGoesOn']({
          limit: dashboardSettingsCount(dashboardPlanEmails(DASHBOARD_PLANS[planId])),
        }),
      ]

const startsNowLine = (
  { plan }: DashboardApiWorkspace,
  { planId, interval }: DashboardPlanChoice,
): string => {
  const { name } = DASHBOARD_PLANS[planId]
  const period = DASHBOARD_SETTINGS_INTERVAL_WORDS[interval]()
  if (planId === plan.id) return m['dashboard.planSwitch.yearStartsNow']()
  return m['dashboard.planSwitch.startsAnew']({ name, period, current: plan.name })
}

const nowView = (
  workspace: DashboardApiWorkspace,
  choice: DashboardPlanChoice,
  change: DashboardApiPlanChange,
): DashboardPlanSwitchView => {
  const { name } = DASHBOARD_PLANS[choice.planId]
  const { plan } = workspace
  const due = dashboardCentsText(change.dueCents)
  const left = dashboardCentsText(change.creditCents)
  return {
    lines: [
      startsNowLine(workspace, choice),
      ...countLines(workspace, choice, change),
      ...(plan.extraEmailCents === null ? [] : [m['dashboard.planSwitch.extraSoFar']()]),
      ...undoneLines(workspace),
    ],
    amounts: [
      { id: 'due', label: m['dashboard.planSwitch.dueToday'](), value: due, counted: true },
      ...(change.creditCents > 0
        ? [
            {
              id: 'left',
              label: m['dashboard.planSwitch.leftOver'](),
              value: m['dashboard.planSwitch.leftOverLine']({ amount: left }),
              counted: true,
            },
          ]
        : []),
      ...priceItemsOf(choice, change),
    ],
    action:
      change.dueCents > 0
        ? m['dashboard.planSwitch.payAndSwitch']({ amount: due })
        : m['dashboard.planSwitch.switchNow'](),
    dismiss: DASHBOARD_CREATE_CANCEL(),
    done: {
      title:
        choice.planId === plan.id
          ? m['dashboard.planSwitch.yearTitle']()
          : m['dashboard.planSwitch.switchedTitle']({ name }),
      description: m['dashboard.planSwitch.switchedLine'](),
    },
  }
}

const laterView = (
  workspace: DashboardApiWorkspace,
  choice: DashboardPlanChoice,
  change: DashboardApiPlanChange,
): DashboardPlanSwitchView => {
  const day = dashboardLongDay(change.startsAt)
  return {
    lines: [
      choice.planId === workspace.plan.id
        ? m['dashboard.planSwitch.monthsStartLater']({ day })
        : m['dashboard.planSwitch.startsLater']({ current: workspace.plan.name, day }),
      ...countLines(workspace, choice, change),
      ...undoneLines(workspace),
    ],
    amounts: [
      { id: 'starts', label: m['dashboard.planSwitch.starts'](), value: day },
      ...priceItemsOf(choice, change),
    ],
    action: m['dashboard.planSwitch.switchOn']({ day }),
    dismiss: DASHBOARD_CREATE_CANCEL(),
    done: {
      title: m['dashboard.planSwitch.plannedTitle'](),
      description: m['dashboard.planSwitch.plannedLine']({ day }),
    },
  }
}

export const planSwitchViewOf = (
  workspace: DashboardApiWorkspace,
  choice: DashboardPlanChoice,
  change: DashboardApiPlanChange,
): DashboardPlanSwitchView => {
  if (dashboardPlanLeaves(choice)) return leftView(workspace, change)
  if (change.starts === DASHBOARD_PLAN_STARTS.KEPT) return keptView(workspace)
  return change.starts === DASHBOARD_PLAN_STARTS.NOW
    ? nowView(workspace, choice, change)
    : laterView(workspace, choice, change)
}
