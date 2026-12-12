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

export const DASHBOARD_STEP_KIND_LABELS: Record<DashboardAutomationStepKind, string> = {
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL]: 'Send email',
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELAY]: 'Delay',
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL]: 'Wait until',
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT]: 'Wait for event',
  [DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION]: 'Condition',
  [DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH]: 'Branch',
  [DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT]: 'Split',
  [DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT]: 'Update contact',
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT]: 'Delete contact',
  [DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE]: 'Add to audience',
  [DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE]: 'Remove from audience',
  [DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK]: 'Webhook',
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT]: 'Send event',
  [DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI]: 'Ask AI',
  [DASHBOARD_AUTOMATION_STEP_KINDS.LOOP]: 'Loop',
  [DASHBOARD_AUTOMATION_STEP_KINDS.EXIT]: 'Exit',
}

export const DASHBOARD_SYSTEM_EVENT_LABELS: Record<DashboardSystemEvent, string> = {
  [DASHBOARD_SYSTEM_EVENTS.CONTACT_CREATED]: 'A contact is added to the workspace',
  [DASHBOARD_SYSTEM_EVENTS.CONTACT_JOINED]: 'A contact joins an audience',
  [DASHBOARD_SYSTEM_EVENTS.CONTACT_LEFT]: 'A contact leaves an audience',
  [DASHBOARD_SYSTEM_EVENTS.CONTACT_UPDATED]: 'A contact is updated',
  [DASHBOARD_SYSTEM_EVENTS.CONTACT_SUBSCRIBED]: 'A contact subscribes again',
  [DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED]: 'A contact unsubscribes',
  [DASHBOARD_SYSTEM_EVENTS.EMAIL_DELIVERED]: 'An email is delivered',
  [DASHBOARD_SYSTEM_EVENTS.EMAIL_OPENED]: 'An email is opened',
  [DASHBOARD_SYSTEM_EVENTS.EMAIL_CLICKED]: 'A link in an email is clicked',
  [DASHBOARD_SYSTEM_EVENTS.EMAIL_BOUNCED]: 'An email bounces',
  [DASHBOARD_SYSTEM_EVENTS.EMAIL_COMPLAINED]: 'An email is marked as spam',
  [DASHBOARD_SYSTEM_EVENTS.EMAIL_RECEIVED]: 'Mail arrives on a domain',
}

export const DASHBOARD_UNIT_ONE: Record<DashboardDurationUnit, string> = {
  [DASHBOARD_DURATION_UNITS.MINUTES]: 'minute',
  [DASHBOARD_DURATION_UNITS.HOURS]: 'hour',
  [DASHBOARD_DURATION_UNITS.DAYS]: 'day',
  [DASHBOARD_DURATION_UNITS.WEEKS]: 'week',
}

export const DASHBOARD_UNIT_MANY: Record<DashboardDurationUnit, string> = {
  [DASHBOARD_DURATION_UNITS.MINUTES]: 'minutes',
  [DASHBOARD_DURATION_UNITS.HOURS]: 'hours',
  [DASHBOARD_DURATION_UNITS.DAYS]: 'days',
  [DASHBOARD_DURATION_UNITS.WEEKS]: 'weeks',
}

export const DASHBOARD_WEEKDAY_LABELS: Record<DashboardWeekday, string> = {
  [DASHBOARD_WEEKDAYS.MON]: 'Monday',
  [DASHBOARD_WEEKDAYS.TUE]: 'Tuesday',
  [DASHBOARD_WEEKDAYS.WED]: 'Wednesday',
  [DASHBOARD_WEEKDAYS.THU]: 'Thursday',
  [DASHBOARD_WEEKDAYS.FRI]: 'Friday',
  [DASHBOARD_WEEKDAYS.SAT]: 'Saturday',
  [DASHBOARD_WEEKDAYS.SUN]: 'Sunday',
}

export const DASHBOARD_WEEKDAY_SHORT: Record<DashboardWeekday, string> = {
  [DASHBOARD_WEEKDAYS.MON]: 'Mon',
  [DASHBOARD_WEEKDAYS.TUE]: 'Tue',
  [DASHBOARD_WEEKDAYS.WED]: 'Wed',
  [DASHBOARD_WEEKDAYS.THU]: 'Thu',
  [DASHBOARD_WEEKDAYS.FRI]: 'Fri',
  [DASHBOARD_WEEKDAYS.SAT]: 'Sat',
  [DASHBOARD_WEEKDAYS.SUN]: 'Sun',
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

export const DASHBOARD_INTERVAL_LABELS: Record<DashboardScheduleInterval, string> = {
  [DASHBOARD_SCHEDULE_INTERVALS.DAY]: 'Every day',
  [DASHBOARD_SCHEDULE_INTERVALS.WEEK]: 'Every week',
  [DASHBOARD_SCHEDULE_INTERVALS.MONTH]: 'Every month',
}

export const DASHBOARD_RUN_LOOKS: Record<DashboardRunStatus, DashboardStatusLook> = {
  [DASHBOARD_RUN_STATUSES.RUNNING]: { label: 'Running', badge: 'info' },
  [DASHBOARD_RUN_STATUSES.WAITING]: { label: 'Waiting', badge: 'neutral' },
  [DASHBOARD_RUN_STATUSES.COMPLETED]: { label: 'Completed', badge: 'success' },
  [DASHBOARD_RUN_STATUSES.EXITED]: { label: 'Left early', badge: 'neutral' },
  [DASHBOARD_RUN_STATUSES.FAILED]: { label: 'Failed', badge: 'danger' },
  [DASHBOARD_RUN_STATUSES.CANCELED]: { label: 'Cancelled', badge: 'warning' },
}

export const DASHBOARD_RUN_REASON_LABELS: Record<DashboardRunReason, string> = {
  [DASHBOARD_RUN_REASONS.EXIT_STEP]: 'Reached an exit step',
  [DASHBOARD_RUN_REASONS.GOAL]: 'An exit event arrived',
  [DASHBOARD_RUN_REASONS.UNSUBSCRIBED]: 'Unsubscribed',
  [DASHBOARD_RUN_REASONS.CONTACT_DELETED]: 'Contact deleted',
  [DASHBOARD_RUN_REASONS.AUTOMATION_DELETED]: 'Automation deleted',
  [DASHBOARD_RUN_REASONS.AUTOMATION_STOPPED]: 'Automation stopped',
  [DASHBOARD_RUN_REASONS.MISSING_VARIABLE]: 'A value was missing',
  [DASHBOARD_RUN_REASONS.SEND_REFUSED]: 'Email refused',
  [DASHBOARD_RUN_REASONS.STEP_FAILED]: 'A step failed',
  [DASHBOARD_RUN_REASONS.CANCELED]: 'Cancelled by a person',
}

export const DASHBOARD_TRIGGER_NO_EVENT: string = 'No event chosen yet'

export const DASHBOARD_TRIGGER_MANUAL: string = 'When you enrol someone'

export const DASHBOARD_TRIGGER_NO_SCHEDULE: string = 'No schedule set yet'

export const DASHBOARD_TRIGGER_NO_DATE: string = 'No date chosen yet'

export const DASHBOARD_DURATION_UNSET: string = 'Not set'

export const DASHBOARD_LIST_JOINER: string = ', '

export const DASHBOARD_RUN_PARAM: string = 'run'

export const DASHBOARD_EMAIL_AUTOMATION_LABEL: string = 'Automation'

export const DASHBOARD_EMAIL_OPEN_RUN: string = 'Open the run'
