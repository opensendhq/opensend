import type { DashboardStatusLook } from '@/types/interfaces/dashboard-lists'
import {
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_DURATION_UNITS,
  DASHBOARD_RUN_REASONS,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_SCHEDULE_INTERVALS,
  DASHBOARD_SYSTEM_EVENTS,
  DASHBOARD_WEEKDAYS,
} from '@repo/api/constants/dashboard-automations'
import type {
  DashboardAutomationStepKind,
  DashboardDurationUnit,
  DashboardRunReason,
  DashboardRunStatus,
  DashboardScheduleInterval,
  DashboardSystemEvent,
  DashboardWeekday,
} from '@repo/api/types/types/dashboard-automations'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_STEP_KIND_LABELS: Record<DashboardAutomationStepKind, () => string> = {
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL]: () =>
    m['dashboard.automationText.stepKindLabels.sendEmail'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELAY]: () =>
    m['dashboard.automationText.stepKindLabels.delay'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL]: () =>
    m['dashboard.automationText.stepKindLabels.waitUntil'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT]: () =>
    m['dashboard.automationText.stepKindLabels.waitForEvent'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION]: () =>
    m['dashboard.automationText.stepKindLabels.condition'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH]: () =>
    m['dashboard.automationText.stepKindLabels.branch'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT]: () =>
    m['dashboard.automationText.stepKindLabels.split'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT]: () =>
    m['dashboard.automationText.stepKindLabels.updateContact'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT]: () =>
    m['dashboard.automationText.stepKindLabels.deleteContact'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE]: () =>
    m['dashboard.automationText.stepKindLabels.addToAudience'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE]: () =>
    m['dashboard.automationText.stepKindLabels.removeFromAudience'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK]: () =>
    m['dashboard.automationText.stepKindLabels.webhook'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT]: () =>
    m['dashboard.automationText.stepKindLabels.sendEvent'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI]: () =>
    m['dashboard.automationText.stepKindLabels.askAi'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.LOOP]: () => m['dashboard.automationText.stepKindLabels.loop'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.EXIT]: () => m['dashboard.automationText.stepKindLabels.exit'](),
}

export const DASHBOARD_SYSTEM_EVENT_LABELS: Record<DashboardSystemEvent, () => string> = {
  [DASHBOARD_SYSTEM_EVENTS.CONTACT_CREATED]: () =>
    m['dashboard.automationText.systemEventLabels.contactCreated'](),
  [DASHBOARD_SYSTEM_EVENTS.CONTACT_JOINED]: () =>
    m['dashboard.automationText.systemEventLabels.contactJoined'](),
  [DASHBOARD_SYSTEM_EVENTS.CONTACT_LEFT]: () =>
    m['dashboard.automationText.systemEventLabels.contactLeft'](),
  [DASHBOARD_SYSTEM_EVENTS.CONTACT_UPDATED]: () =>
    m['dashboard.automationText.systemEventLabels.contactUpdated'](),
  [DASHBOARD_SYSTEM_EVENTS.CONTACT_SUBSCRIBED]: () =>
    m['dashboard.automationText.systemEventLabels.contactSubscribed'](),
  [DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED]: () =>
    m['dashboard.automationText.systemEventLabels.contactUnsubscribed'](),
  [DASHBOARD_SYSTEM_EVENTS.EMAIL_DELIVERED]: () =>
    m['dashboard.automationText.systemEventLabels.emailDelivered'](),
  [DASHBOARD_SYSTEM_EVENTS.EMAIL_OPENED]: () =>
    m['dashboard.automationText.systemEventLabels.emailOpened'](),
  [DASHBOARD_SYSTEM_EVENTS.EMAIL_CLICKED]: () =>
    m['dashboard.automationText.systemEventLabels.emailClicked'](),
  [DASHBOARD_SYSTEM_EVENTS.EMAIL_BOUNCED]: () =>
    m['dashboard.automationText.systemEventLabels.emailBounced'](),
  [DASHBOARD_SYSTEM_EVENTS.EMAIL_COMPLAINED]: () =>
    m['dashboard.automationText.systemEventLabels.emailComplained'](),
  [DASHBOARD_SYSTEM_EVENTS.EMAIL_RECEIVED]: () =>
    m['dashboard.automationText.systemEventLabels.emailReceived'](),
}

export const DASHBOARD_UNIT_ONE: Record<DashboardDurationUnit, () => string> = {
  [DASHBOARD_DURATION_UNITS.MINUTES]: () => m['dashboard.automationText.unitOne.minutes'](),
  [DASHBOARD_DURATION_UNITS.HOURS]: () => m['dashboard.automationText.unitOne.hours'](),
  [DASHBOARD_DURATION_UNITS.DAYS]: () => m['dashboard.automationText.unitOne.days'](),
  [DASHBOARD_DURATION_UNITS.WEEKS]: () => m['dashboard.automationText.unitOne.weeks'](),
}

export const DASHBOARD_UNIT_MANY: Record<DashboardDurationUnit, () => string> = {
  [DASHBOARD_DURATION_UNITS.MINUTES]: () => m['dashboard.automationText.unitMany.minutes'](),
  [DASHBOARD_DURATION_UNITS.HOURS]: () => m['dashboard.automationText.unitMany.hours'](),
  [DASHBOARD_DURATION_UNITS.DAYS]: () => m['dashboard.automationText.unitMany.days'](),
  [DASHBOARD_DURATION_UNITS.WEEKS]: () => m['dashboard.automationText.unitMany.weeks'](),
}

export const DASHBOARD_WEEKDAY_LABELS: Record<DashboardWeekday, () => string> = {
  [DASHBOARD_WEEKDAYS.MON]: () => m['dashboard.automationText.weekdayLabels.mon'](),
  [DASHBOARD_WEEKDAYS.TUE]: () => m['dashboard.automationText.weekdayLabels.tue'](),
  [DASHBOARD_WEEKDAYS.WED]: () => m['dashboard.automationText.weekdayLabels.wed'](),
  [DASHBOARD_WEEKDAYS.THU]: () => m['dashboard.automationText.weekdayLabels.thu'](),
  [DASHBOARD_WEEKDAYS.FRI]: () => m['dashboard.automationText.weekdayLabels.fri'](),
  [DASHBOARD_WEEKDAYS.SAT]: () => m['dashboard.automationText.weekdayLabels.sat'](),
  [DASHBOARD_WEEKDAYS.SUN]: () => m['dashboard.automationText.weekdayLabels.sun'](),
}

export const DASHBOARD_WEEKDAY_SHORT: Record<DashboardWeekday, () => string> = {
  [DASHBOARD_WEEKDAYS.MON]: () => m['dashboard.automationText.weekdayShort.mon'](),
  [DASHBOARD_WEEKDAYS.TUE]: () => m['dashboard.automationText.weekdayShort.tue'](),
  [DASHBOARD_WEEKDAYS.WED]: () => m['dashboard.automationText.weekdayShort.wed'](),
  [DASHBOARD_WEEKDAYS.THU]: () => m['dashboard.automationText.weekdayShort.thu'](),
  [DASHBOARD_WEEKDAYS.FRI]: () => m['dashboard.automationText.weekdayShort.fri'](),
  [DASHBOARD_WEEKDAYS.SAT]: () => m['dashboard.automationText.weekdayShort.sat'](),
  [DASHBOARD_WEEKDAYS.SUN]: () => m['dashboard.automationText.weekdayShort.sun'](),
}

export const DASHBOARD_WEEK_ORDER: readonly DashboardWeekday[] = [
  DASHBOARD_WEEKDAYS.MON,
  DASHBOARD_WEEKDAYS.TUE,
  DASHBOARD_WEEKDAYS.WED,
  DASHBOARD_WEEKDAYS.THU,
  DASHBOARD_WEEKDAYS.FRI,
  DASHBOARD_WEEKDAYS.SAT,
  DASHBOARD_WEEKDAYS.SUN,
]

export const DASHBOARD_INTERVAL_LABELS: Record<DashboardScheduleInterval, () => string> = {
  [DASHBOARD_SCHEDULE_INTERVALS.DAY]: () => m['dashboard.automationText.intervalLabels.day'](),
  [DASHBOARD_SCHEDULE_INTERVALS.WEEK]: () => m['dashboard.automationText.intervalLabels.week'](),
  [DASHBOARD_SCHEDULE_INTERVALS.MONTH]: () => m['dashboard.automationText.intervalLabels.month'](),
}

export const DASHBOARD_RUN_LOOKS = (): Record<DashboardRunStatus, DashboardStatusLook> => ({
  [DASHBOARD_RUN_STATUSES.RUNNING]: {
    label: m['dashboard.automationText.runLooks.running.label'](),
    badge: 'info',
  },
  [DASHBOARD_RUN_STATUSES.WAITING]: {
    label: m['dashboard.automationText.runLooks.waiting.label'](),
    badge: 'neutral',
  },
  [DASHBOARD_RUN_STATUSES.COMPLETED]: {
    label: m['dashboard.automationText.runLooks.completed.label'](),
    badge: 'success',
  },
  [DASHBOARD_RUN_STATUSES.EXITED]: {
    label: m['dashboard.automationText.runLooks.exited.label'](),
    badge: 'neutral',
  },
  [DASHBOARD_RUN_STATUSES.FAILED]: {
    label: m['dashboard.automationText.runLooks.failed.label'](),
    badge: 'danger',
  },
  [DASHBOARD_RUN_STATUSES.CANCELED]: {
    label: m['dashboard.automationText.runLooks.canceled.label'](),
    badge: 'warning',
  },
})

export const DASHBOARD_RUN_REASON_LABELS: Record<DashboardRunReason, () => string> = {
  [DASHBOARD_RUN_REASONS.EXIT_STEP]: () => m['dashboard.automationText.runReasonLabels.exitStep'](),
  [DASHBOARD_RUN_REASONS.GOAL]: () => m['dashboard.automationText.runReasonLabels.goal'](),
  [DASHBOARD_RUN_REASONS.UNSUBSCRIBED]: () =>
    m['dashboard.automationText.runReasonLabels.unsubscribed'](),
  [DASHBOARD_RUN_REASONS.CONTACT_DELETED]: () =>
    m['dashboard.automationText.runReasonLabels.contactDeleted'](),
  [DASHBOARD_RUN_REASONS.AUTOMATION_DELETED]: () =>
    m['dashboard.automationText.runReasonLabels.automationDeleted'](),
  [DASHBOARD_RUN_REASONS.AUTOMATION_STOPPED]: () =>
    m['dashboard.automationText.runReasonLabels.automationStopped'](),
  [DASHBOARD_RUN_REASONS.MISSING_VARIABLE]: () =>
    m['dashboard.automationText.runReasonLabels.missingVariable'](),
  [DASHBOARD_RUN_REASONS.SEND_REFUSED]: () =>
    m['dashboard.automationText.runReasonLabels.sendRefused'](),
  [DASHBOARD_RUN_REASONS.STEP_FAILED]: () =>
    m['dashboard.automationText.runReasonLabels.stepFailed'](),
  [DASHBOARD_RUN_REASONS.CANCELED]: () => m['dashboard.automationText.runReasonLabels.canceled'](),
}

export const DASHBOARD_TRIGGER_NO_EVENT: string = 'No event chosen yet'

export const DASHBOARD_TRIGGER_MANUAL = (): string => m['dashboard.automationText.triggerManual']()

export const DASHBOARD_TRIGGER_NO_SCHEDULE = (): string =>
  m['dashboard.automationText.triggerNoSchedule']()

export const DASHBOARD_TRIGGER_NO_DATE = (): string => m['dashboard.automationText.triggerNoDate']()

export const DASHBOARD_DURATION_UNSET = (): string => m['dashboard.automationText.durationUnset']()

export const DASHBOARD_LIST_JOINER: string = ', '

export const DASHBOARD_RUN_PARAM: string = 'run'

export const DASHBOARD_EMAIL_AUTOMATION_LABEL = (): string =>
  m['dashboard.automationText.emailAutomationLabel']()

export const DASHBOARD_EMAIL_OPEN_RUN = (): string => m['dashboard.automationText.emailOpenRun']()
