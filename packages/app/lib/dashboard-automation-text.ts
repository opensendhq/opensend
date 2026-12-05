import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import {
  DASHBOARD_EDITOR_TABS,
  DASHBOARD_EDITOR_TAB_PARAM,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_DURATION_UNSET,
  DASHBOARD_INTERVAL_LABELS,
  DASHBOARD_LIST_JOINER,
  DASHBOARD_RUN_PARAM,
  DASHBOARD_SYSTEM_EVENT_LABELS,
  DASHBOARD_TRIGGER_MANUAL,
  DASHBOARD_TRIGGER_NO_DATE,
  DASHBOARD_TRIGGER_NO_EVENT,
  DASHBOARD_TRIGGER_NO_SCHEDULE,
  DASHBOARD_UNIT_MANY,
  DASHBOARD_UNIT_ONE,
  DASHBOARD_WEEKDAY_LABELS,
} from '@/constants/dashboard-automation-text'
import type { DashboardApiAutomationTrigger } from '@/types/types/dashboard-api'
import {
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_SCHEDULE_INTERVALS,
  DASHBOARD_SYSTEM_EVENTS,
} from '@repo/api/constants/dashboard-automations'
import { valuesOf } from '@repo/api/constants/sets'
import type {
  DashboardDurationUnit,
  DashboardSystemEvent,
} from '@repo/api/types/types/dashboard-automations'

export const automationDurationText = (
  amount: number | undefined,
  unit: DashboardDurationUnit | undefined,
): string => {
  if (amount === undefined || unit === undefined) return DASHBOARD_DURATION_UNSET
  return `${amount.toLocaleString()} ${amount === 1 ? DASHBOARD_UNIT_ONE[unit] : DASHBOARD_UNIT_MANY[unit]}`
}

export const automationEventText = (name: string | undefined): string => {
  if (!name) return DASHBOARD_TRIGGER_NO_EVENT
  const system = valuesOf(DASHBOARD_SYSTEM_EVENTS).find(
    (event): event is DashboardSystemEvent => event === name,
  )
  return system ? DASHBOARD_SYSTEM_EVENT_LABELS[system] : `Event ${name}`
}

const scheduleText = (trigger: DashboardApiAutomationTrigger): string => {
  if (!trigger.every || !trigger.time) return DASHBOARD_TRIGGER_NO_SCHEDULE
  if (trigger.every === DASHBOARD_SCHEDULE_INTERVALS.MONTH) {
    return `Day ${trigger.dayOfMonth ?? 1} of every month at ${trigger.time}`
  }
  const days = (trigger.days ?? []).map((day) => DASHBOARD_WEEKDAY_LABELS[day])
  if (trigger.every === DASHBOARD_SCHEDULE_INTERVALS.WEEK && days.length > 0) {
    return `Every ${days.join(DASHBOARD_LIST_JOINER)} at ${trigger.time}`
  }
  return `${DASHBOARD_INTERVAL_LABELS[trigger.every]} at ${trigger.time}`
}

const dateText = (trigger: DashboardApiAutomationTrigger): string => {
  if (!trigger.property) return DASHBOARD_TRIGGER_NO_DATE
  const offset = trigger.offsetDays ?? 0
  const days = Math.abs(offset)
  const noun = days === 1 ? 'day' : 'days'
  const when =
    offset === 0
      ? `On ${trigger.property}`
      : `${days} ${noun} ${offset < 0 ? 'before' : 'after'} ${trigger.property}`
  return trigger.yearly ? `${when}, every year` : when
}

export const automationTriggerText = (trigger: DashboardApiAutomationTrigger): string => {
  if (trigger.kind === DASHBOARD_AUTOMATION_TRIGGER_KINDS.MANUAL) return DASHBOARD_TRIGGER_MANUAL
  if (trigger.kind === DASHBOARD_AUTOMATION_TRIGGER_KINDS.SCHEDULE) return scheduleText(trigger)
  if (trigger.kind === DASHBOARD_AUTOMATION_TRIGGER_KINDS.DATE) return dateText(trigger)
  return automationEventText(trigger.event)
}

export const automationRunHref = (automationId: string, runId: string): string => {
  const query = new URLSearchParams({
    [DASHBOARD_EDITOR_TAB_PARAM]: DASHBOARD_EDITOR_TABS.RUNS,
    [DASHBOARD_RUN_PARAM]: runId,
  })
  return `${dashboardPath(DASHBOARD_SCREENS.AUTOMATION, automationId)}?${query.toString()}`
}
