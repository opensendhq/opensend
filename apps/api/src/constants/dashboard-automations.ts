import type {
  DashboardAiModels,
  DashboardAutomationCounts,
  DashboardAutomationPauseReasons,
  DashboardAutomationReentries,
  DashboardAutomationSettings,
  DashboardAutomationStatuses,
  DashboardAutomationStepKinds,
  DashboardAutomationTrigger,
  DashboardAutomationTriggerKinds,
  DashboardBackfillStatuses,
  DashboardCapActions,
  DashboardCapScopes,
  DashboardConditionEmailStatuses,
  DashboardConditionKinds,
  DashboardConditionMatches,
  DashboardConditionOperators,
  DashboardDurationUnits,
  DashboardEventFieldTypes,
  DashboardPauseModes,
  DashboardProblemCodes,
  DashboardRunReasons,
  DashboardRunSources,
  DashboardRunStatuses,
  DashboardScheduleIntervals,
  DashboardStepCounts,
  DashboardStepMoves,
  DashboardStepOutcomes,
  DashboardSystemEvents,
  DashboardWeekdays,
} from '#api/types/interfaces/dashboard-automations'
import { DASHBOARD_TEXT_MAX } from '#api/constants/dashboard'
import {
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
} from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_ID_PREFIXES,
} from '#api/constants/dashboard-sets'
import type { DashboardToolWithheld } from '#api/types/interfaces/dashboard-surfaces'
import type {
  DashboardAutomationCounter,
  DashboardAutomationResumed,
  DashboardAutomationStepKind,
  DashboardCapScope,
  DashboardConditionKind,
  DashboardConditionOperator,
  DashboardDurationUnit,
  DashboardRunReason,
  DashboardRunStatus,
  DashboardStepCounter,
  DashboardSystemEvent,
  DashboardWeekday,
} from '#api/types/types/dashboard-automations'
import type { DashboardFieldValue } from '#api/types/types/dashboard'
import type { DashboardEmailStatus } from '#api/types/types/dashboard-sets'

export const DASHBOARD_AUTOMATION_STATUSES: DashboardAutomationStatuses = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  PAUSED: 'paused',
}

export const DASHBOARD_AUTOMATION_TRIGGER_KINDS: DashboardAutomationTriggerKinds = {
  EVENT: 'event',
  SCHEDULE: 'schedule',
  DATE: 'date',
  MANUAL: 'manual',
}

export const DASHBOARD_SYSTEM_EVENTS: DashboardSystemEvents = {
  CONTACT_CREATED: 'contact.created',
  CONTACT_UPDATED: 'contact.updated',
  CONTACT_SUBSCRIBED: 'contact.subscribed',
  CONTACT_UNSUBSCRIBED: 'contact.unsubscribed',
  CONTACT_JOINED: 'contact.joined',
  CONTACT_LEFT: 'contact.left',
  EMAIL_DELIVERED: 'email.delivered',
  EMAIL_OPENED: 'email.opened',
  EMAIL_CLICKED: 'email.clicked',
  EMAIL_BOUNCED: 'email.bounced',
  EMAIL_COMPLAINED: 'email.complained',
  EMAIL_RECEIVED: 'email.received',
}

export const DASHBOARD_AUTOMATION_STEP_KINDS: DashboardAutomationStepKinds = {
  SEND_EMAIL: 'send_email',
  DELAY: 'delay',
  WAIT_UNTIL: 'wait_until',
  WAIT_FOR_EVENT: 'wait_for_event',
  CONDITION: 'condition',
  BRANCH: 'branch',
  SPLIT: 'split',
  UPDATE_CONTACT: 'update_contact',
  DELETE_CONTACT: 'delete_contact',
  ADD_TO_AUDIENCE: 'add_to_audience',
  REMOVE_FROM_AUDIENCE: 'remove_from_audience',
  WEBHOOK: 'webhook',
  SEND_EVENT: 'send_event',
  ASK_AI: 'ask_ai',
  LOOP: 'loop',
  EXIT: 'exit',
}

export const DASHBOARD_DURATION_UNITS: DashboardDurationUnits = {
  MINUTES: 'minutes',
  HOURS: 'hours',
  DAYS: 'days',
  WEEKS: 'weeks',
}

export const DASHBOARD_WEEKDAYS: DashboardWeekdays = {
  SUN: 'sun',
  MON: 'mon',
  TUE: 'tue',
  WED: 'wed',
  THU: 'thu',
  FRI: 'fri',
  SAT: 'sat',
}

export const DASHBOARD_WEEKDAY_ORDER: readonly DashboardWeekday[] = [
  DASHBOARD_WEEKDAYS.SUN,
  DASHBOARD_WEEKDAYS.MON,
  DASHBOARD_WEEKDAYS.TUE,
  DASHBOARD_WEEKDAYS.WED,
  DASHBOARD_WEEKDAYS.THU,
  DASHBOARD_WEEKDAYS.FRI,
  DASHBOARD_WEEKDAYS.SAT,
]

export const DASHBOARD_SCHEDULE_INTERVALS: DashboardScheduleIntervals = {
  DAY: 'day',
  WEEK: 'week',
  MONTH: 'month',
}

export const DASHBOARD_CONDITION_KINDS: DashboardConditionKinds = {
  DATA: 'data',
  WAITED: 'waited',
  CONTACT: 'contact',
  EMAIL: 'email',
  EVENT: 'event',
  AUDIENCE: 'audience',
  SUBSCRIBED: 'subscribed',
  GROUP: 'group',
}

export const DASHBOARD_CONDITION_OPERATORS: DashboardConditionOperators = {
  EQUALS: 'equals',
  NOT_EQUALS: 'not_equals',
  GREATER_THAN: 'greater_than',
  GREATER_OR_EQUAL: 'greater_or_equal',
  LESS_THAN: 'less_than',
  LESS_OR_EQUAL: 'less_or_equal',
  CONTAINS: 'contains',
  NOT_CONTAINS: 'not_contains',
  STARTS_WITH: 'starts_with',
  ENDS_WITH: 'ends_with',
  EXISTS: 'exists',
  IS_EMPTY: 'is_empty',
}

export const DASHBOARD_CONDITION_MATCHES: DashboardConditionMatches = {
  ALL: 'all',
  ANY: 'any',
}

export const DASHBOARD_CONDITION_EMAIL_STATUSES: DashboardConditionEmailStatuses = {
  DELIVERED: 'delivered',
  OPENED: 'opened',
  CLICKED: 'clicked',
  BOUNCED: 'bounced',
  COMPLAINED: 'complained',
}

export const DASHBOARD_AUTOMATION_REENTRIES: DashboardAutomationReentries = {
  ONCE: 'once',
  AFTER_EXIT: 'after_exit',
  ALWAYS: 'always',
}

export const DASHBOARD_PAUSE_MODES: DashboardPauseModes = {
  HOLD: 'hold',
  FINISH: 'finish',
  CANCEL: 'cancel',
}

export const DASHBOARD_AUTOMATION_PAUSE_REASONS: DashboardAutomationPauseReasons = {
  MANUAL: 'manual',
  SENDER: 'sender',
  TEMPLATE: 'template',
  AUDIENCE: 'audience',
  WEBHOOK: 'webhook',
  LIMIT: 'limit',
  MODEL: 'model',
}

export const DASHBOARD_CAP_SCOPES: DashboardCapScopes = {
  AUTOMATION: 'automation',
  WORKSPACE: 'workspace',
  ALL: 'all',
}

export const DASHBOARD_CAP_SOURCES: Record<DashboardCapScope, string> = {
  [DASHBOARD_CAP_SCOPES.AUTOMATION]: ' from this automation',
  [DASHBOARD_CAP_SCOPES.WORKSPACE]: ' from automations',
  [DASHBOARD_CAP_SCOPES.ALL]: '',
}

export const DASHBOARD_CAP_ACTIONS: DashboardCapActions = {
  SKIP: 'skip',
  WAIT: 'wait',
}

export const DASHBOARD_AI_MODELS: DashboardAiModels = {
  STANDARD: 'standard',
  FAST: 'fast',
}

export const DASHBOARD_RUN_STATUSES: DashboardRunStatuses = {
  RUNNING: 'running',
  WAITING: 'waiting',
  COMPLETED: 'completed',
  EXITED: 'exited',
  FAILED: 'failed',
  CANCELED: 'canceled',
}

export const DASHBOARD_RUN_REASONS: DashboardRunReasons = {
  EXIT_STEP: 'exit_step',
  GOAL: 'goal',
  UNSUBSCRIBED: 'unsubscribed',
  CONTACT_DELETED: 'contact_deleted',
  AUTOMATION_DELETED: 'automation_deleted',
  AUTOMATION_STOPPED: 'automation_stopped',
  MISSING_VARIABLE: 'missing_variable',
  SEND_REFUSED: 'send_refused',
  STEP_FAILED: 'step_failed',
  CANCELED: 'canceled',
}

export const DASHBOARD_STEP_OUTCOMES: DashboardStepOutcomes = {
  SENT: 'sent',
  DONE: 'done',
  WAITING: 'waiting',
  WAITED: 'waited',
  YES: 'yes',
  NO: 'no',
  SKIPPED: 'skipped',
  FAILED: 'failed',
}

export const DASHBOARD_PROBLEM_CODES: DashboardProblemCodes = {
  MISSING: 'missing',
  INVALID: 'invalid',
  UNKNOWN_STEP: 'unknown_step',
  UNREACHABLE: 'unreachable',
  LOOP: 'loop',
  EMPTY: 'empty',
}

export const DASHBOARD_EVENT_FIELD_TYPES: DashboardEventFieldTypes = {
  STRING: 'string',
  NUMBER: 'number',
  BOOLEAN: 'boolean',
  DATE: 'date',
}

export const DASHBOARD_RUN_SOURCES: DashboardRunSources = {
  SCHEDULE: 'schedule',
  DATE: 'date',
  MANUAL: 'manual',
  TEST: 'test',
  BACKFILL: 'backfill',
}

export const DASHBOARD_BACKFILL_STATUSES: DashboardBackfillStatuses = {
  RUNNING: 'running',
  DONE: 'done',
}

export const DASHBOARD_BACKFILL_EVENTS: readonly string[] = [
  DASHBOARD_SYSTEM_EVENTS.CONTACT_CREATED,
  DASHBOARD_SYSTEM_EVENTS.CONTACT_UPDATED,
  DASHBOARD_SYSTEM_EVENTS.CONTACT_SUBSCRIBED,
  DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED,
  DASHBOARD_SYSTEM_EVENTS.CONTACT_JOINED,
]

export const DASHBOARD_STEP_MOVES: DashboardStepMoves = {
  NEXT: 'next',
  WAIT: 'wait',
  RETRY: 'retry',
  END: 'end',
  HOLD: 'hold',
}

export const DASHBOARD_TWO_WAY_STEPS: readonly DashboardAutomationStepKind[] = [
  DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION,
  DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT,
  DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
]

export const DASHBOARD_LAST_STEPS: readonly DashboardAutomationStepKind[] = [
  DASHBOARD_AUTOMATION_STEP_KINDS.EXIT,
  DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT,
]

export const DASHBOARD_WAIT_STEPS: readonly DashboardAutomationStepKind[] = [
  DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
  DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL,
  DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
]

export const DASHBOARD_LOOP_WAIT_STEPS: readonly DashboardAutomationStepKind[] = [
  DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
  DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL,
  DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
]

export const DASHBOARD_SIDE_EFFECT_STEPS: readonly DashboardAutomationStepKind[] = [
  DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT,
  DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT,
  DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE,
  DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE,
  DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK,
  DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT,
]

export const DASHBOARD_BUILT_ON_STEPS: readonly DashboardAutomationStepKind[] = [
  DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
  DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT,
  DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT,
  DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT,
  DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE,
  DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE,
]

export const DASHBOARD_LIVE_RUN_STATUSES: readonly DashboardRunStatus[] = [
  DASHBOARD_RUN_STATUSES.RUNNING,
  DASHBOARD_RUN_STATUSES.WAITING,
]

export const DASHBOARD_RUN_UNFINISHED: Record<string, DashboardFieldValue> = { finishedAt: null }

export const DASHBOARD_VALUE_OPERATORS: readonly DashboardConditionOperator[] = [
  DASHBOARD_CONDITION_OPERATORS.EQUALS,
  DASHBOARD_CONDITION_OPERATORS.NOT_EQUALS,
  DASHBOARD_CONDITION_OPERATORS.GREATER_THAN,
  DASHBOARD_CONDITION_OPERATORS.GREATER_OR_EQUAL,
  DASHBOARD_CONDITION_OPERATORS.LESS_THAN,
  DASHBOARD_CONDITION_OPERATORS.LESS_OR_EQUAL,
  DASHBOARD_CONDITION_OPERATORS.CONTAINS,
  DASHBOARD_CONDITION_OPERATORS.NOT_CONTAINS,
  DASHBOARD_CONDITION_OPERATORS.STARTS_WITH,
  DASHBOARD_CONDITION_OPERATORS.ENDS_WITH,
]

export const DASHBOARD_FIELD_CONDITIONS: readonly DashboardConditionKind[] = [
  DASHBOARD_CONDITION_KINDS.DATA,
  DASHBOARD_CONDITION_KINDS.WAITED,
  DASHBOARD_CONDITION_KINDS.CONTACT,
]

export const DASHBOARD_TRIGGER_CONDITIONS: readonly DashboardConditionKind[] = [
  DASHBOARD_CONDITION_KINDS.DATA,
  DASHBOARD_CONDITION_KINDS.CONTACT,
  DASHBOARD_CONDITION_KINDS.AUDIENCE,
  DASHBOARD_CONDITION_KINDS.SUBSCRIBED,
  DASHBOARD_CONDITION_KINDS.GROUP,
]

export const DASHBOARD_AUTOMATION_STEPS_MAX: number = 200

export const DASHBOARD_AUTOMATION_CONDITIONS_MAX: number = 10

export const DASHBOARD_AUTOMATION_BRANCHES_MAX: number = 8

export const DASHBOARD_AUTOMATION_BRANCHES_MIN: number = 2

export const DASHBOARD_AUTOMATION_SHARES_MAX: number = 8

export const DASHBOARD_AUTOMATION_SHARES_MIN: number = 2

export const DASHBOARD_AUTOMATION_LOOP_MAX: number = 100

export const DASHBOARD_AUTOMATION_CHOICES_MAX: number = 8

export const DASHBOARD_AUTOMATION_CHOICES_MIN: number = 2

export const DASHBOARD_AI_PROMPT_MAX: number = 4_000

export const DASHBOARD_AI_FILLED_MAX: number = 30_000

export const DASHBOARD_AI_ANSWER_MAX: number = 2_000

export const DASHBOARD_AI_CHOICE_MAX: number = 64

export const DASHBOARD_AI_ANSWER_SHOWN: number = 80

export const DASHBOARD_AI_CALLS_PER_TICK: number = 10

export const DASHBOARD_AI_TIMEOUT_MS: number = 30_000

export const DASHBOARD_AI_TOKENS_MAX: number = 800

export const DASHBOARD_AI_RETRIES: number = 1

export const DASHBOARD_AI_THROTTLE_KIND: string = 'automation-ai'

export const DASHBOARD_AI_RESERVED_NAMES: readonly string[] = [
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
]

export const DASHBOARD_AI_QUOTES: RegExp = /^["'\u201c\u2018`]+|["'\u201d\u2019`]+$/g

export const DASHBOARD_AI_FOLD: RegExp = /[^\p{L}\p{N}]+/gu

export const DASHBOARD_CAP_EMAILS_MAX: number = 50

export const DASHBOARD_CAP_SENDS_KEPT: number = 200

export const DASHBOARD_CAP_PRIOR_MAX: number = 1_000

export const DASHBOARD_CAP_PRIOR_PAGE: number = 100

export const DASHBOARD_CAP_UNSENT_STATUSES: DashboardEmailStatus[] = [
  DASHBOARD_EMAIL_STATUSES.FAILED,
  DASHBOARD_EMAIL_STATUSES.CANCELED,
]

export const DASHBOARD_PASS_PREFIX: string = 'p'

export const DASHBOARD_AUTOMATION_VERSIONS_PAGE: number = 10

export const DASHBOARD_AUTOMATION_VERSIONS_PAGE_MAX: number = 20

export const DASHBOARD_UNIT_SINGULAR: Record<DashboardDurationUnit, string> = {
  [DASHBOARD_DURATION_UNITS.MINUTES]: 'minute',
  [DASHBOARD_DURATION_UNITS.HOURS]: 'hour',
  [DASHBOARD_DURATION_UNITS.DAYS]: 'day',
  [DASHBOARD_DURATION_UNITS.WEEKS]: 'week',
}

export const DASHBOARD_AUTOMATION_EXITS_MAX: number = 10

export const DASHBOARD_AUTOMATION_FLOW_MAX_BYTES: number = 1_000_000

export const DASHBOARD_AUTOMATION_WAIT_MAX_MS: number = 31_536_000_000

export const DASHBOARD_AUTOMATION_AMOUNT_MAX: number = 525_600

export const DASHBOARD_AUTOMATION_DAYS_MAX: number = 365

export const DASHBOARD_AUTOMATION_MONTH_DAY_MAX: number = 28

export const DASHBOARD_AUTOMATION_PERCENT_MAX: number = 99

export const DASHBOARD_PERCENT: number = 100

export const DASHBOARD_DURATION_MS: Record<DashboardDurationUnit, number> = {
  [DASHBOARD_DURATION_UNITS.MINUTES]: 60_000,
  [DASHBOARD_DURATION_UNITS.HOURS]: 3_600_000,
  [DASHBOARD_DURATION_UNITS.DAYS]: 86_400_000,
  [DASHBOARD_DURATION_UNITS.WEEKS]: 604_800_000,
}

export const DASHBOARD_AUTOMATION_STEP_ID: RegExp = /^[A-Za-z][A-Za-z0-9_]{0,63}$/

export const DASHBOARD_EVENT_NAME: RegExp = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,63}$/

export const DASHBOARD_CLOCK_TIME: RegExp = /^(?:[01]\d|2[0-3]):[0-5]\d$/

export const DASHBOARD_PROPERTY_KEY: RegExp = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/

export const DASHBOARD_DAY_SHAPE: RegExp = /^(\d{4})-(\d{2})-(\d{2})/

export const DASHBOARD_DAY_ONLY: RegExp = /^(\d{4})-(\d{2})-(\d{2})$/

export const DASHBOARD_EPOCH_DIGITS: RegExp = /^\d{9,13}$/

export const DASHBOARD_EPOCH_SECONDS_BELOW: number = 100_000_000_000

export const DASHBOARD_MS_PER_SECOND: number = 1_000

export const DASHBOARD_EVENT_DATA_MAX_BYTES: number = 10_000

export const DASHBOARD_EVENT_FIELDS_MAX: number = 50

export const DASHBOARD_CONTACT_PROPERTIES_MAX: number = 50

export const DASHBOARD_PROPERTY_VALUE_MAX: number = 500

export const DASHBOARD_CONDITION_FILLED_MAX: number =
  DASHBOARD_TEXT_MAX * DASHBOARD_EVENT_DATA_MAX_BYTES

export const DASHBOARD_SYSTEM_EVENT_PREFIXES: readonly string[] = [
  'contact.',
  'email.',
  'automation.',
]

export const DASHBOARD_EVENT_RESERVED: string =
  'Names that start with contact., email. or automation. belong to the built-in events.'

export const DASHBOARD_EVENT_DATA_LARGE: string = 'The data of an event takes at most 10 KB.'

export const dashboardPropertyCut = (keys: string): string =>
  `Cut to the ${DASHBOARD_PROPERTY_VALUE_MAX} characters a property takes: ${keys}.`

export const DASHBOARD_TIMEZONE_UNKNOWN: string =
  'That is not a time zone. Use a name such as Europe/London.'

export const DASHBOARD_STEP_IDS_REPEAT: string = 'Two steps have the same id.'

export const DASHBOARD_PROPERTIES_MANY: string = 'A contact takes at most 50 properties.'

export const DASHBOARD_UTC: string = 'UTC'

export const DASHBOARD_TOOL_UNSUBSCRIBES_KEPT: string =
  '`settings.respectUnsubscribes` cannot be `false` in a tool: it would email people who unsubscribed. Leave it out to keep what is saved. A person can change it in the dashboard.'

export const DASHBOARD_TOOL_RESUBSCRIBE_REFUSED: string =
  'A step cannot set `subscription` to `subscribed` in a tool: it would subscribe people again who said no. A person can add such a step in the dashboard.'

export const DASHBOARD_TOOL_WITHHELD_SETTINGS: DashboardToolWithheld[] = [
  {
    path: 'settings.respectUnsubscribes',
    value: false,
    why: DASHBOARD_TOOL_UNSUBSCRIBES_KEPT,
  },
  {
    path: 'steps.subscription',
    value: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
    why: DASHBOARD_TOOL_RESUBSCRIBE_REFUSED,
  },
]

export const DASHBOARD_TOOL_TO_REFUSED: string =
  'In a tool, the `to` of a step cannot hold `{{email}}`: it would email a person of the run who has unsubscribed. Leave `to` out to write to that person, or give another address.'

export const DASHBOARD_TOOL_GOODBYE_REFUSED: string =
  'A tool cannot make an automation that emails people because they unsubscribed. With the trigger `contact.unsubscribed`, give each `send_email` step a `to` of your own, or leave those steps out. A person can add them in the dashboard.'

export const DASHBOARD_TOOL_BACKFILL_REFUSED: string =
  'A tool cannot put everyone who unsubscribed through an automation, so one that starts with `contact.unsubscribed` is not backfilled here. A person can do it in the dashboard.'

export const DASHBOARD_AUTOMATION_SETTINGS: DashboardAutomationSettings = {
  timezone: DASHBOARD_UTC,
  reentry: DASHBOARD_AUTOMATION_REENTRIES.AFTER_EXIT,
  reentryAfterDays: 0,
  window: null,
  exitOn: [],
  respectUnsubscribes: true,
  frequencyCap: null,
  timezoneProperty: null,
}

export const DASHBOARD_AUTOMATION_TRIGGER: DashboardAutomationTrigger = {
  kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT,
}

export const DASHBOARD_AUTOMATION_RESUMED: DashboardAutomationResumed = {
  status: DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
  pauseMode: null,
  pausedReason: null,
  pausedDetail: '',
}

export const DASHBOARD_AUTOMATION_NO_COUNTS: DashboardAutomationCounts = {
  entered: 0,
  active: 0,
  completed: 0,
  exited: 0,
  failed: 0,
  canceled: 0,
  sent: 0,
}

export const DASHBOARD_STEP_NO_COUNTS: DashboardStepCounts = {
  entered: 0,
  here: 0,
  done: 0,
  failed: 0,
  skipped: 0,
  sent: 0,
  delivered: 0,
  opened: 0,
  clicked: 0,
  bounced: 0,
  complained: 0,
  yes: 0,
  no: 0,
}

export const DASHBOARD_STEP_TITLES: Record<DashboardAutomationStepKind, string> = {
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

export const DASHBOARD_RUN_END_STATUS: Record<DashboardRunReason, DashboardRunStatus> = {
  [DASHBOARD_RUN_REASONS.EXIT_STEP]: DASHBOARD_RUN_STATUSES.EXITED,
  [DASHBOARD_RUN_REASONS.GOAL]: DASHBOARD_RUN_STATUSES.EXITED,
  [DASHBOARD_RUN_REASONS.UNSUBSCRIBED]: DASHBOARD_RUN_STATUSES.EXITED,
  [DASHBOARD_RUN_REASONS.CONTACT_DELETED]: DASHBOARD_RUN_STATUSES.EXITED,
  [DASHBOARD_RUN_REASONS.AUTOMATION_DELETED]: DASHBOARD_RUN_STATUSES.EXITED,
  [DASHBOARD_RUN_REASONS.AUTOMATION_STOPPED]: DASHBOARD_RUN_STATUSES.CANCELED,
  [DASHBOARD_RUN_REASONS.MISSING_VARIABLE]: DASHBOARD_RUN_STATUSES.FAILED,
  [DASHBOARD_RUN_REASONS.SEND_REFUSED]: DASHBOARD_RUN_STATUSES.FAILED,
  [DASHBOARD_RUN_REASONS.STEP_FAILED]: DASHBOARD_RUN_STATUSES.FAILED,
  [DASHBOARD_RUN_REASONS.CANCELED]: DASHBOARD_RUN_STATUSES.CANCELED,
}

export const DASHBOARD_RUN_END_DETAILS: Record<DashboardRunReason, string> = {
  [DASHBOARD_RUN_REASONS.EXIT_STEP]: 'An exit step ended the run.',
  [DASHBOARD_RUN_REASONS.GOAL]: 'An exit event arrived.',
  [DASHBOARD_RUN_REASONS.UNSUBSCRIBED]: 'The contact has unsubscribed.',
  [DASHBOARD_RUN_REASONS.CONTACT_DELETED]: 'The contact is gone.',
  [DASHBOARD_RUN_REASONS.AUTOMATION_DELETED]: 'The automation was deleted.',
  [DASHBOARD_RUN_REASONS.AUTOMATION_STOPPED]: 'The automation was stopped.',
  [DASHBOARD_RUN_REASONS.MISSING_VARIABLE]: 'A value the email needs is missing.',
  [DASHBOARD_RUN_REASONS.SEND_REFUSED]: 'The email was refused.',
  [DASHBOARD_RUN_REASONS.STEP_FAILED]: 'A step failed.',
  [DASHBOARD_RUN_REASONS.CANCELED]: 'Cancelled by a person.',
}

export const DASHBOARD_RUNS_PER_TICK: number = 50

export const DASHBOARD_COUNTS_PER_WRITE: number = 40

export const DASHBOARD_RUN_LANES: number = 5

export const DASHBOARD_SESSION_ROWS_MAX: number = 6

export const DASHBOARD_CAP_SCOPE_FIELD: string = 'live.settings.frequencyCap.scope'

export const DASHBOARD_RUN_TICK_MS: number = 30_000

export const DASHBOARD_SWEEP_TICK_MS: number = 15_000

export const DASHBOARD_SWEEP_LANES: number = 1

export const DASHBOARD_RUN_STEPS_MAX: number = 25

export const DASHBOARD_RUN_LEASE_MS: number = 300_000

export const DASHBOARD_RUNS_ADVANCED_MS: number = 15_000

export const DASHBOARD_RUNS_ADVANCED_WORK: string = 'runs_advanced'

export const DASHBOARD_RUN_RETRY_MS: readonly number[] = [300_000, 900_000, 3_600_000]

export const DASHBOARD_RUN_PATIENT_MS: number = 3_600_000

export const DASHBOARD_RUN_PATIENT_TRIES: number = 26

export const DASHBOARD_RUN_LOG_MAX: number = 400

export const DASHBOARD_RUN_INLINE_MAX: number = 5

export const DASHBOARD_SWEEP_CHUNK: number = 50

export const DASHBOARD_EARLIEST_ZONE: string = 'Pacific/Kiritimati'

export const DASHBOARD_AUTOMATIONS_PER_TICK: number = 10

export const DASHBOARD_AUTOMATION_DEPTH_MAX: number = 3

export const DASHBOARD_SANDBOX_SIGNAL_DEPTH: number = DASHBOARD_AUTOMATION_DEPTH_MAX + 1

export const DASHBOARD_EVENT_LOG_RECENT: number = 25

export const DASHBOARD_FLOW_DRAFT: string = 'draft'

export const DASHBOARD_FLOW_VERSION: string = 'v'

export const DASHBOARD_FLOW_SEPARATOR: string = '.'

export const DASHBOARD_KEY_SEPARATOR: string = '|'

export const DASHBOARD_DATA_PATH_SEPARATOR: string = '.'

export const DASHBOARD_COPY_SUFFIX: string = ' (copy)'

export const DASHBOARD_TEST_SUBJECT: string = '[Test] '

export const DASHBOARD_CLOCK_LOCALE: string = 'en-US'

export const DASHBOARD_CLOCK_FORMAT: Intl.DateTimeFormatOptions = {
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
}

export const DASHBOARD_CLOCK_SEPARATOR: string = ':'

export const DASHBOARD_MINUTES_PER_HOUR: number = 60

export const DASHBOARD_DAYS_PER_WEEK: number = 7

export const DASHBOARD_MONTHS_PER_YEAR: number = 12

export const DASHBOARD_YEAR_DIGITS: number = 4

export const DASHBOARD_DAY_DIGITS: number = 2

export const DASHBOARD_MONTH_DAY_START: number = 5

export const DASHBOARD_DAY_KEY_SEPARATOR: string = '-'

export const DASHBOARD_SCHEDULE_SEARCH_DAYS: number = 8

export const DASHBOARD_SCHEDULE_SEARCH_MONTHS: number = 3

export const DASHBOARD_REPLY_HEADER: string = 'In-Reply-To'

export const DASHBOARD_REFERENCES_HEADER: string = 'References'

export const DASHBOARD_REPLY_DATA_KEY: string = 'message_id'

export const DASHBOARD_AUTOMATIC_HEADER: string = 'Auto-Submitted'

export const DASHBOARD_AUTOMATIC_ANSWER: string = 'auto-replied'

export const DASHBOARD_ANSWER_THROTTLE_KIND: string = 'automation-answer'

export const DASHBOARD_ANSWER_WINDOW_MS: number = 3_600_000

export const DASHBOARD_ANSWERS_PER_WINDOW: number = 10

export const DASHBOARD_ANSWER_DAY_KIND: string = 'automation-answer-day'

export const DASHBOARD_ANSWER_DAY_MS: number = 86_400_000

export const DASHBOARD_ANSWERS_PER_DAY: number = 20

export const DASHBOARD_ECHO_KIND: string = 'automation-echo'

export const DASHBOARD_ECHO_KEEP_MS: number = 86_400_000

export const DASHBOARD_ECHO_SEPARATOR: string = ' '

export const DASHBOARD_CHAIN_KIND: string = 'automation-chain'

export const DASHBOARD_CHAIN_WINDOW_MS: number = 3_600_000

export const DASHBOARD_CHAINED_PER_WINDOW: number = 100

export const DASHBOARD_CHAINED_ENOUGH: string =
  'Automations already set off 100 events and runs for this person within the hour, so this event was left out. Automations that start each other would otherwise go on without end.'

export const DASHBOARD_ANSWERED_ENOUGH: string =
  'This address already got as many automatic answers as one address gets, 10 an hour and 20 a day, so this one was left out. Two automatic answers would otherwise write to each other without end.'

export const DASHBOARD_STEP_DETAIL_MAX: number = 300

export const DASHBOARD_TEST_SKIPPED: string = 'Skipped in a test run.'

export const DASHBOARD_NO_CONTACT: string = 'There is no contact for this address.'

export const DASHBOARD_NO_PROVIDER: string = 'Stored and queued. No sending provider is connected.'

export const DASHBOARD_WINDOW_CLOSED: string = 'Waiting for the sending hours to open.'

export const DASHBOARD_EVENT_ARRIVED: string = 'The event arrived.'

export const DASHBOARD_EVENT_TIMED_OUT: string = 'The event did not arrive in time.'

export const DASHBOARD_ALREADY_MEMBER: string = 'Already in that audience.'

export const DASHBOARD_NOT_MEMBER: string = 'Not in that audience.'

export const DASHBOARD_CONTACTS_FULL: string = 'The plan has no room for another contact.'

export const DASHBOARD_STEP_GONE: string = 'The step this run was on is not part of its version.'

export const DASHBOARD_RETRIES_SPENT: string = 'The sending provider could not be reached.'

export const DASHBOARD_AI_UNREACHED: string = 'The model could not be reached.'

export const DASHBOARD_AI_DEFERRED: string = 'Waiting for its turn to ask the model.'

export const dashboardAiDaySpent = (steps: number, until: string, roomier: boolean): string =>
  `This workspace is past the ${steps} AI steps a day its plan allows. It goes on ${until}${roomier ? ', or at once on a larger plan' : ''}.`

export const dashboardAiSaved = (name: string): string => `Saved the answer as ${name}.`

export const dashboardAiChose = (choice: string, name: string): string =>
  `Chose ${choice}, saved as ${name}.`

export const dashboardAiNoChoice = (answer: string, name: string): string =>
  `The answer, ${answer}, is none of the choices, so ${name} is empty.`

export const dashboardAiSystem = (product: string, choices: readonly string[]): string =>
  [
    `You are one step of an email automation in ${product}.`,
    'Do what the request asks and answer with the result alone: no greeting, no explanation, no quotes and no Markdown.',
    ...(choices.length > 0
      ? [
          `Answer with exactly one of these choices, written as it is here: ${choices.join(', ')}.`,
          'When none of them fits, answer with the single word none.',
        ]
      : []),
  ].join(' ')

export const dashboardShareTaken = (name: string): string => `Took the share ${name}.`

export const dashboardLoopAgain = (pass: number, times: number): string =>
  `Went back, pass ${pass} of ${times}.`

export const dashboardLoopDone = (times: number): string =>
  times === 1 ? 'Went on after going back once.' : `Went on after going back ${times} times.`

export const DASHBOARD_TEST_LOOP: string = 'A test goes round a loop once.'

export const dashboardCapReached = (count: number, span: string, scope: DashboardCapScope): string =>
  `The frequency cap is reached: ${count === 1 ? '1 email' : `${count} emails`}${DASHBOARD_CAP_SOURCES[scope]} in the last ${span}.`

export const dashboardCapWait = (until: string): string =>
  `Over the frequency cap. It goes on ${until}.`

export const dashboardMissingVariables = (names: string): string =>
  `No value for ${names}. Send it in the data of the event, or set it on the step.`

export const dashboardWaitDetail = (until: string): string => `Until ${until}.`

export const DASHBOARD_DATE_PASSED: string = 'The date had passed, so the run went on at once.'

export const DASHBOARD_DATE_FAR: string = 'The date is more than a year away.'

export const dashboardNoDate = (source: string): string => `No date to wait for in ${source}.`

export const dashboardProblemMissing = (what: string): string => `${what} is missing.`

export const dashboardProblemUnknownStep = (id: string): string => `There is no step with the id ${id}.`

export const dashboardProblemLoop = (id: string): string =>
  `The step ${id} leads back to itself. Go back with a loop step.`

export const dashboardProblemLoopAway = (id: string): string =>
  `The step ${id} does not lead to this loop, so the loop cannot go back to it.`

export const DASHBOARD_PROBLEM_LOOP_WAIT: string =
  'A loop needs a wait on every way round, such as a delay, so it never sends a burst.'

export const DASHBOARD_PROBLEM_SHARES_FEW: string = 'A split into shares needs at least two of them.'

export const DASHBOARD_PROBLEM_SHARES_SUM: string = 'The shares of a split have to add up to 100.'

export const DASHBOARD_PROBLEM_SHARE_NAME_TAKEN: string =
  'Two shares of one split cannot have the same name.'

export const DASHBOARD_PROBLEM_SPLIT_BOTH: string = 'A split takes a percent or shares, not both.'

export const DASHBOARD_PROBLEM_CHOICES_FEW: string = 'Give at least two choices, or none.'

export const DASHBOARD_PROBLEM_CHOICE_TAKEN: string = 'Two choices cannot have the same name.'

export const DASHBOARD_PROBLEM_CHOICE_BLANK: string = 'A choice has no name.'

export const DASHBOARD_PROBLEM_SAVE_TAKEN: string =
  'The automation fills that name itself. Save the answer under another one.'

export const DASHBOARD_PROBLEM_MODEL: string = 'No model is connected, so the AI step cannot run.'

export const DASHBOARD_PROBLEM_DESIGN_TEMPLATE: string =
  'An email step uses a template or a design of its own, not both.'

export const DASHBOARD_PROBLEM_CAP_LONG: string = 'A frequency cap looks back 365 days at most.'

export const dashboardProblemUnreachable = (id: string): string =>
  `Nothing leads to the step ${id}, so it never runs.`

export const DASHBOARD_PROBLEM_NO_STEPS: string = 'Add at least one step.'

export const DASHBOARD_PROBLEM_NOT_EMAIL: string = 'That step does not send an email.'

export const DASHBOARD_PROBLEM_ONE_ADDRESS: string =
  'This takes one email address. Add a step for each further one.'

export const DASHBOARD_PROBLEM_BRANCHES_FEW: string = 'A branch needs at least two paths.'

export const DASHBOARD_PROBLEM_BRANCH_NAME_TAKEN: string =
  'Two paths of one branch cannot have the same name.'

export const DASHBOARD_BRANCH_NONE: string = 'No path matched.'

export const dashboardBranchTaken = (name: string): string => `Took the path ${name}.`

export const DASHBOARD_PROBLEM_WINDOW: string = 'The sending hours have to end after they start.'

export const DASHBOARD_PROBLEM_WAIT_LONG: string = 'A wait is at most 365 days.'

export const DASHBOARD_PROBLEM_TRIGGER_CONDITION: string =
  'A trigger can test the data of the event, the contact, an audience and the subscription.'

export const DASHBOARD_PROBLEM_SENDER: string =
  'The sender is not on a verified domain of this workspace.'

export const DASHBOARD_PROBLEM_TEMPLATE: string = 'There is no published template with that id.'

export const DASHBOARD_PROBLEM_NO_SUBJECT: string =
  'This email has no subject. Give the step one, or its template.'

export const DASHBOARD_PROBLEM_NO_BODY: string = 'The template of this email has no message.'

export const DASHBOARD_PROBLEM_EMPTY_EMAIL: string =
  'An email of this automation has no subject or no message. Fix its template, then resume.'

export const DASHBOARD_EMAIL_CAME_EMPTY: string =
  'The subject of this email came out empty for this person.'

export const DASHBOARD_EMAIL_NOT_ONE_ADDRESS: string =
  'The recipient or the reply address of this email did not come out as one email address.'

export const DASHBOARD_PROBLEM_LIMIT: string =
  'This workspace has no emails left this month. It goes on by itself once the month has turned, or as soon as there is room again.'

export const DASHBOARD_PROBLEM_AUDIENCE: string = 'There is no audience with that id.'

export const DASHBOARD_PROBLEM_WEBHOOK: string = 'There is no enabled webhook with that id.'

export const DASHBOARD_PROBLEM_LABELS: Record<string, string> = {
  event: 'The name of the event',
  audienceId: 'The audience',
  every: 'How often it repeats',
  time: 'The time of day',
  days: 'The days of the week',
  dayOfMonth: 'The day of the month',
  property: 'The property that holds the date',
  from: 'The sender',
  subject: 'The subject',
  html: 'The message',
  amount: 'How long to wait',
  unit: 'The unit of the wait',
  conditions: 'At least one condition',
  percent: 'The share of the split',
  properties: 'What to change on the contact',
  webhookId: 'The webhook',
  field: 'The name of the value',
  operator: 'How to compare',
  value: 'The value to compare with',
  step: 'The step that sent the email',
  status: 'What happened to the email',
  name: 'The name of the path',
  back: 'The step to go back to',
  times: 'How many times to go back',
  prompt: 'What to ask the model',
  save: 'The name the answer is saved under',
}

export const DASHBOARD_PROBLEM_FALLBACK_LABEL: string = 'A value'

export const DASHBOARD_TRIGGER_FIELD: string = 'trigger'

export const DASHBOARD_SETTINGS_WINDOW_FIELD: string = 'settings.window'

export const DASHBOARD_STEPS_FIELD: string = 'steps'

export const DASHBOARD_CONDITIONS_FIELD: string = 'conditions'

export const DASHBOARD_BRANCHES_FIELD: string = 'branches'

export const DASHBOARD_SHARES_FIELD: string = 'shares'

export const DASHBOARD_CHOICES_FIELD: string = 'choices'

export const DASHBOARD_BACK_FIELD: string = 'back'

export const DASHBOARD_SAVE_FIELD: string = 'save'

export const DASHBOARD_PROMPT_FIELD: string = 'prompt'

export const DASHBOARD_STEP_HOLDER: string = 'step'

export const DASHBOARD_PERCENT_FIELD: string = 'percent'

export const DASHBOARD_DESIGN_STEP_FIELD: string = 'design'

export const DASHBOARD_SETTINGS_CAP_FIELD: string = 'settings.frequencyCap'

export const DASHBOARD_SETTINGS_EXIT_FIELD: string = 'settings.exitOn'

export const DASHBOARD_TRIGGER_EVENT_FIELD: string = 'trigger.event'

export const DASHBOARD_UNTRACKED_EVENTS: readonly string[] = [
  DASHBOARD_SYSTEM_EVENTS.EMAIL_OPENED,
  DASHBOARD_SYSTEM_EVENTS.EMAIL_CLICKED,
]

export const DASHBOARD_UNTRACKED_STATUSES: readonly string[] = [
  DASHBOARD_CONDITION_EMAIL_STATUSES.OPENED,
  DASHBOARD_CONDITION_EMAIL_STATUSES.CLICKED,
]

export const dashboardProblemUntracked = (service: string): string =>
  `${service} counts no opens and no clicks, and this server needs a public https address to count them itself. Until it has one, it never learns of one.`

export const DASHBOARD_BRANCH_TO_FIELD: string = 'to'

export const DASHBOARD_BRANCH_NAME_FIELD: string = 'name'

export const DASHBOARD_OTHERWISE_FIELD: string = 'no'

export const DASHBOARD_FIELD_SEPARATOR: string = '.'

export const DASHBOARD_HASH_BASIS: number = 2_166_136_261

export const DASHBOARD_HASH_PRIME: number = 16_777_619

export const DASHBOARD_RUN_STEP_SEPARATOR: string = ':'

export const DASHBOARD_AUTOMATION_EMAIL_SALT: string = 'automation email\n'

export const DASHBOARD_RUN_END_COUNTERS: Partial<
  Record<DashboardRunStatus, DashboardAutomationCounter>
> = {
  [DASHBOARD_RUN_STATUSES.COMPLETED]: 'completed',
  [DASHBOARD_RUN_STATUSES.EXITED]: 'exited',
  [DASHBOARD_RUN_STATUSES.FAILED]: 'failed',
  [DASHBOARD_RUN_STATUSES.CANCELED]: 'canceled',
}

export const DASHBOARD_EMAIL_SYSTEM_EVENTS: Partial<
  Record<DashboardEmailStatus, DashboardSystemEvent>
> = {
  [DASHBOARD_EMAIL_STATUSES.DELIVERED]: DASHBOARD_SYSTEM_EVENTS.EMAIL_DELIVERED,
  [DASHBOARD_EMAIL_STATUSES.OPENED]: DASHBOARD_SYSTEM_EVENTS.EMAIL_OPENED,
  [DASHBOARD_EMAIL_STATUSES.CLICKED]: DASHBOARD_SYSTEM_EVENTS.EMAIL_CLICKED,
  [DASHBOARD_EMAIL_STATUSES.BOUNCED]: DASHBOARD_SYSTEM_EVENTS.EMAIL_BOUNCED,
  [DASHBOARD_EMAIL_STATUSES.COMPLAINED]: DASHBOARD_SYSTEM_EVENTS.EMAIL_COMPLAINED,
}

export const DASHBOARD_EMAIL_STEP_COUNTERS: Partial<
  Record<DashboardEmailStatus, DashboardStepCounter>
> = {
  [DASHBOARD_EMAIL_STATUSES.DELIVERED]: 'delivered',
  [DASHBOARD_EMAIL_STATUSES.OPENED]: 'opened',
  [DASHBOARD_EMAIL_STATUSES.CLICKED]: 'clicked',
  [DASHBOARD_EMAIL_STATUSES.BOUNCED]: 'bounced',
  [DASHBOARD_EMAIL_STATUSES.COMPLAINED]: 'complained',
}

export const DASHBOARD_OUTCOME_COUNTERS: Partial<
  Record<string, DashboardStepCounter>
> = {
  [DASHBOARD_STEP_OUTCOMES.SENT]: 'sent',
  [DASHBOARD_STEP_OUTCOMES.YES]: 'yes',
  [DASHBOARD_STEP_OUTCOMES.NO]: 'no',
  [DASHBOARD_STEP_OUTCOMES.SKIPPED]: 'skipped',
}

export const DASHBOARD_AUTOMATION_LOG_SCOPE: string = 'dashboard-automations'

export const DASHBOARD_RUN_ACTIVE_FIELD: string = 'activeKey'

export const DASHBOARD_RUN_WAIT_FIELD: string = 'waitKey'

export const DASHBOARD_RUN_PARKED_FIELD: string = 'parked'

export const DASHBOARD_RUN_CRASHED: string = 'A step failed on our side.'

export const DASHBOARD_RUN_RETRIED: string = 'Tried again.'

export const DASHBOARD_HOOK_ENTERED: string = 'entered'

export const DASHBOARD_HOOK_FINISHED: string = 'finished'

export const DASHBOARD_AUDIENCE_DATA_KEY: string = 'audience_id'

export const DASHBOARD_CHANGED_DATA_KEY: string = 'changed'

export const dashboardMarketingProblem = (reason: string): string =>
  `${reason} If these emails are transactional, such as receipts, turn off the setting that respects unsubscribes.`

export const dashboardStepProblem = (step: string, message: string): string =>
  `Step ${step}: ${message}`

export const dashboardEventFieldProblem = (field: string, type: string): string =>
  `${field} has to be a ${type}.`

export const DASHBOARD_EVENT_SEND_CALL: string = 'events.send'

export const DASHBOARD_TRUE_TEXT: string = 'true'

export const DASHBOARD_FALSE_TEXT: string = 'false'

export const dashboardFlowId = (automationId: string, version: number): string =>
  [
    automationId,
    version === 0 ? DASHBOARD_FLOW_DRAFT : `${DASHBOARD_FLOW_VERSION}${version}`,
  ].join(DASHBOARD_FLOW_SEPARATOR)

export const dashboardEventId = (name: string): string => `${DASHBOARD_ID_PREFIXES.EVENT}_${name}`

export const dashboardEntryId = (automationId: string, email: string): string =>
  [automationId, email].join(DASHBOARD_RUN_STEP_SEPARATOR)

export const dashboardPassKey = (stepId: string, pass: number): string =>
  pass > 1 ? [stepId, `${DASHBOARD_PASS_PREFIX}${pass}`].join(DASHBOARD_RUN_STEP_SEPARATOR) : stepId

export const dashboardPersonKey = (workspaceId: string, email: string): string =>
  [workspaceId, email].join(DASHBOARD_KEY_SEPARATOR)

export const dashboardHookEventId = (runId: string, part: string): string =>
  [DASHBOARD_ID_PREFIXES.EVENT, runId, part].join('_')

export const DASHBOARD_CONTACT_EMAIL_FIELD: string = 'email'
