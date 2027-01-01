import type {
  DashboardAiModel,
  DashboardAutomationPauseReason,
  DashboardAutomationReentry,
  DashboardAutomationStatus,
  DashboardAutomationStepKind,
  DashboardAutomationTriggerKind,
  DashboardCapAction,
  DashboardCapScope,
  DashboardConditionEmailStatus,
  DashboardConditionKind,
  DashboardConditionMatch,
  DashboardConditionOperator,
  DashboardDurationUnit,
  DashboardEventFieldType,
  DashboardPauseMode,
  DashboardProblemCode,
  DashboardRunReason,
  DashboardRunStatus,
  DashboardScheduleInterval,
  DashboardStepMove,
  DashboardStepOutcome,
  DashboardWeekday,
} from '#api/types/types/dashboard-automations'
import type {
  DashboardContactRow,
  DashboardDomainRow,
  DashboardPorts,
  DashboardRow,
  DashboardStore,
  DashboardWebhookRow,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardDesign,
  DashboardDesignDraft,
} from '#api/types/interfaces/dashboard-design'
import type { DashboardTopicRow } from '#api/types/interfaces/dashboard-people'
import type { DashboardDefer, DashboardLimitId } from '#api/types/types/dashboard'
import type { DashboardContactStatus } from '#api/types/types/dashboard-sets'
import type { DashboardTopicChoice } from '#api/types/types/dashboard-people'

export interface DashboardAutomationStatuses {
  DRAFT: 'draft'
  ACTIVE: 'active'
  PAUSED: 'paused'
}

export interface DashboardAutomationTriggerKinds {
  EVENT: 'event'
  SCHEDULE: 'schedule'
  DATE: 'date'
  MANUAL: 'manual'
}

export interface DashboardSystemEvents {
  CONTACT_CREATED: 'contact.created'
  CONTACT_UPDATED: 'contact.updated'
  CONTACT_SUBSCRIBED: 'contact.subscribed'
  CONTACT_UNSUBSCRIBED: 'contact.unsubscribed'
  CONTACT_JOINED: 'contact.joined'
  CONTACT_LEFT: 'contact.left'
  EMAIL_DELIVERED: 'email.delivered'
  EMAIL_OPENED: 'email.opened'
  EMAIL_CLICKED: 'email.clicked'
  EMAIL_BOUNCED: 'email.bounced'
  EMAIL_COMPLAINED: 'email.complained'
  EMAIL_RECEIVED: 'email.received'
}

export interface DashboardAutomationStepKinds {
  SEND_EMAIL: 'send_email'
  DELAY: 'delay'
  WAIT_UNTIL: 'wait_until'
  WAIT_FOR_EVENT: 'wait_for_event'
  CONDITION: 'condition'
  BRANCH: 'branch'
  SPLIT: 'split'
  UPDATE_CONTACT: 'update_contact'
  DELETE_CONTACT: 'delete_contact'
  ADD_TO_AUDIENCE: 'add_to_audience'
  REMOVE_FROM_AUDIENCE: 'remove_from_audience'
  WEBHOOK: 'webhook'
  SEND_EVENT: 'send_event'
  ASK_AI: 'ask_ai'
  LOOP: 'loop'
  EXIT: 'exit'
}

export interface DashboardDurationUnits {
  MINUTES: 'minutes'
  HOURS: 'hours'
  DAYS: 'days'
  WEEKS: 'weeks'
}

export interface DashboardWeekdays {
  SUN: 'sun'
  MON: 'mon'
  TUE: 'tue'
  WED: 'wed'
  THU: 'thu'
  FRI: 'fri'
  SAT: 'sat'
}

export interface DashboardScheduleIntervals {
  DAY: 'day'
  WEEK: 'week'
  MONTH: 'month'
}

export interface DashboardConditionKinds {
  DATA: 'data'
  WAITED: 'waited'
  CONTACT: 'contact'
  EMAIL: 'email'
  EVENT: 'event'
  AUDIENCE: 'audience'
  SUBSCRIBED: 'subscribed'
  GROUP: 'group'
}

export interface DashboardConditionOperators {
  EQUALS: 'equals'
  NOT_EQUALS: 'not_equals'
  GREATER_THAN: 'greater_than'
  GREATER_OR_EQUAL: 'greater_or_equal'
  LESS_THAN: 'less_than'
  LESS_OR_EQUAL: 'less_or_equal'
  CONTAINS: 'contains'
  NOT_CONTAINS: 'not_contains'
  STARTS_WITH: 'starts_with'
  ENDS_WITH: 'ends_with'
  EXISTS: 'exists'
  IS_EMPTY: 'is_empty'
}

export interface DashboardConditionMatches {
  ALL: 'all'
  ANY: 'any'
}

export interface DashboardConditionEmailStatuses {
  DELIVERED: 'delivered'
  OPENED: 'opened'
  CLICKED: 'clicked'
  BOUNCED: 'bounced'
  COMPLAINED: 'complained'
}

export interface DashboardAutomationReentries {
  ONCE: 'once'
  AFTER_EXIT: 'after_exit'
  ALWAYS: 'always'
}

export interface DashboardPauseModes {
  HOLD: 'hold'
  FINISH: 'finish'
  CANCEL: 'cancel'
}

export interface DashboardAutomationPauseReasons {
  MANUAL: 'manual'
  SENDER: 'sender'
  TEMPLATE: 'template'
  AUDIENCE: 'audience'
  WEBHOOK: 'webhook'
  LIMIT: 'limit'
  MODEL: 'model'
}

export interface DashboardRunStatuses {
  RUNNING: 'running'
  WAITING: 'waiting'
  COMPLETED: 'completed'
  EXITED: 'exited'
  FAILED: 'failed'
  CANCELED: 'canceled'
}

export interface DashboardRunReasons {
  EXIT_STEP: 'exit_step'
  GOAL: 'goal'
  UNSUBSCRIBED: 'unsubscribed'
  CONTACT_DELETED: 'contact_deleted'
  AUTOMATION_DELETED: 'automation_deleted'
  AUTOMATION_STOPPED: 'automation_stopped'
  MISSING_VARIABLE: 'missing_variable'
  SEND_REFUSED: 'send_refused'
  STEP_FAILED: 'step_failed'
  CANCELED: 'canceled'
}

export interface DashboardStepOutcomes {
  SENT: 'sent'
  DONE: 'done'
  WAITING: 'waiting'
  WAITED: 'waited'
  YES: 'yes'
  NO: 'no'
  SKIPPED: 'skipped'
  FAILED: 'failed'
}

export interface DashboardProblemCodes {
  MISSING: 'missing'
  INVALID: 'invalid'
  UNKNOWN_STEP: 'unknown_step'
  UNREACHABLE: 'unreachable'
  LOOP: 'loop'
  EMPTY: 'empty'
}

export interface DashboardEventFieldTypes {
  STRING: 'string'
  NUMBER: 'number'
  BOOLEAN: 'boolean'
  DATE: 'date'
}

export interface DashboardRunSources {
  SCHEDULE: 'schedule'
  DATE: 'date'
  MANUAL: 'manual'
  TEST: 'test'
  BACKFILL: 'backfill'
}

export interface DashboardBackfillStatuses {
  RUNNING: 'running'
  DONE: 'done'
}

export interface DashboardAutomationBackfill {
  cursor: number
  checked: number
  entered: number
  total: number
  startedAt: number
  finishedAt: number | null
}

export interface DashboardStepMoves {
  NEXT: 'next'
  WAIT: 'wait'
  RETRY: 'retry'
  END: 'end'
  HOLD: 'hold'
}

export interface DashboardCapScopes {
  AUTOMATION: 'automation'
  WORKSPACE: 'workspace'
  ALL: 'all'
}

export interface DashboardCapActions {
  SKIP: 'skip'
  WAIT: 'wait'
}

export interface DashboardAiModels {
  STANDARD: 'standard'
  FAST: 'fast'
}

export interface DashboardConditionLeaf {
  kind: DashboardConditionKind
  field?: string
  operator?: DashboardConditionOperator
  value?: string | number | boolean
  step?: string
  status?: DashboardConditionEmailStatus
  event?: string
  withinDays?: number
  audienceId?: string
  not?: boolean
}

export interface DashboardCondition extends DashboardConditionLeaf {
  match?: DashboardConditionMatch
  conditions?: DashboardConditionLeaf[]
}

export interface DashboardSendWindow {
  days: DashboardWeekday[]
  from: string
  to: string
}

export interface DashboardFrequencyCap {
  emails: number
  within: number
  unit: DashboardDurationUnit
  scope: DashboardCapScope
  action: DashboardCapAction
}

export interface DashboardAutomationSettings {
  timezone: string
  reentry: DashboardAutomationReentry
  reentryAfterDays: number
  window: DashboardSendWindow | null
  exitOn: string[]
  respectUnsubscribes: boolean
  frequencyCap: DashboardFrequencyCap | null
  timezoneProperty: string | null
}

export interface DashboardAutomationTrigger {
  kind: DashboardAutomationTriggerKind
  event?: string
  audienceId?: string
  match?: DashboardConditionMatch
  conditions?: DashboardCondition[]
  every?: DashboardScheduleInterval
  time?: string
  days?: DashboardWeekday[]
  dayOfMonth?: number
  property?: string
  offsetDays?: number
  yearly?: boolean
}

export interface DashboardAutomationBranch {
  name: string
  match?: DashboardConditionMatch
  conditions?: DashboardCondition[]
  to?: string | null
}

export interface DashboardAutomationShare {
  name: string
  percent: number
  to?: string | null
}

export interface DashboardAutomationStep {
  id: string
  kind: DashboardAutomationStepKind
  name?: string
  next?: string | null
  yes?: string | null
  no?: string | null
  from?: string
  to?: string
  replyTo?: string
  subject?: string
  html?: string
  text?: string
  template?: string
  variables?: Record<string, string>
  topicId?: string
  amount?: number
  unit?: DashboardDurationUnit
  time?: string
  date?: string
  before?: boolean
  days?: DashboardWeekday[]
  event?: string
  match?: DashboardConditionMatch
  conditions?: DashboardCondition[]
  branches?: DashboardAutomationBranch[]
  percent?: number
  shares?: DashboardAutomationShare[]
  back?: string
  times?: number
  prompt?: string
  save?: string
  choices?: string[]
  model?: DashboardAiModel
  design?: DashboardDesign
  firstName?: string
  lastName?: string
  properties?: Record<string, string | number | boolean | null>
  subscription?: DashboardContactStatus
  audienceId?: string
  webhookId?: string
  data?: Record<string, string | number | boolean>
}

export interface DashboardAutomationStepDraft extends Omit<DashboardAutomationStep, 'design'> {
  design?: DashboardDesignDraft
}

export interface DashboardDesignedStep extends DashboardAutomationStep {
  html: string
}

export interface DashboardAutomationLive {
  trigger: DashboardAutomationTrigger
  settings: DashboardAutomationSettings
  waits: string[]
}

export interface DashboardAutomationRow extends DashboardRow {
  name: string
  description: string
  status: DashboardAutomationStatus
  pauseMode: DashboardPauseMode | null
  pausedReason: DashboardAutomationPauseReason | null
  pausedDetail: string
  cancelBefore: number | null
  trigger: DashboardAutomationTrigger
  settings: DashboardAutomationSettings
  stepCount: number
  version: number
  publishedAt: number | null
  changed: boolean
  live: DashboardAutomationLive | null
}

export interface DashboardAutomationFlowRow extends DashboardRow {
  automationId: string
  version: number
  steps: DashboardAutomationStep[]
  trigger: DashboardAutomationTrigger | null
  settings: DashboardAutomationSettings | null
  publishedAt: number | null
}

export interface DashboardRunStepRow {
  id: string
  kind: DashboardAutomationStepKind
  name: string
  outcome: DashboardStepOutcome
  detail: string
  emailId: string | null
  at: number
}

export interface DashboardAutomationRunRow extends DashboardRow {
  automationId: string
  version: number
  email: string
  contactId: string | null
  status: DashboardRunStatus
  stepId: string | null
  dueAt: number | null
  waitingSince: number | null
  waitKey: string | null
  matched: boolean
  parked: string | null
  activeKey: string | null
  entryId: string | null
  source: string
  data: Record<string, unknown>
  waited: Record<string, Record<string, unknown>>
  depth: number
  test: boolean
  attempts: number
  reason: DashboardRunReason | null
  detail: string
  finishedAt: number | null
  log: DashboardRunStepRow[]
  loops: Record<string, number>
  visits: Record<string, number>
}

export interface DashboardAutomationEntryRow extends DashboardRow {
  automationId: string
  email: string
  runId: string
  freeAt: number | null
}

export interface DashboardStepCounts {
  entered: number
  here: number
  done: number
  failed: number
  skipped: number
  sent: number
  delivered: number
  opened: number
  clicked: number
  bounced: number
  complained: number
  yes: number
  no: number
}

export interface DashboardAutomationCounts {
  entered: number
  active: number
  completed: number
  exited: number
  failed: number
  canceled: number
  sent: number
}

export interface DashboardAutomationStateRow extends DashboardRow, DashboardAutomationCounts {
  lastRunAt: number | null
  steps: Record<string, Partial<DashboardStepCounts>>
  dueAt: number | null
  sweepCursor: number | null
  sweepDay: string
  sweepLast: string | null
  releasing: boolean
  limitId: DashboardLimitId | null
  backfill: DashboardAutomationBackfill | null
}

export interface DashboardEventRow extends DashboardRow {
  name: string
  schema: Record<string, DashboardEventFieldType> | null
  received: number
  lastReceivedAt: number | null
}

export interface DashboardEventLogRow extends DashboardRow {
  eventId: string
  name: string
  email: string
  contactId: string | null
  data: Record<string, unknown>
  started: number
  resumed: number
  exited: number
}

export interface DashboardEmailOrigin {
  id: string
  runId: string
  stepId: string
  depth: number
}

export interface DashboardAutomationProblem {
  code: DashboardProblemCode
  step: string | null
  field: string
  message: string
  blocking: boolean
}

export interface DashboardAutomationDefinition {
  trigger: DashboardAutomationTrigger
  steps: DashboardAutomationStep[]
  settings: DashboardAutomationSettings
}

export interface DashboardMarketingFlow {
  trigger: Pick<DashboardAutomationTrigger, 'event'>
  steps: readonly Pick<DashboardAutomationStep, 'id' | 'kind' | 'to'>[]
  settings: Pick<DashboardAutomationSettings, 'respectUnsubscribes'>
}

export interface DashboardMailPath {
  from: string
  to: string
}

export interface DashboardSignal {
  workspaceId: string
  name: string
  email: string
  contactId: string | null
  audienceId: string | null
  data: Record<string, unknown>
  depth: number
  logged?: boolean
}

export interface DashboardAutomationListener {
  id: string
  createdAt: number
  version: number
  exitOn: string[]
  waits: string[]
  starts: string | null
  capScope: DashboardCapScope | null
}

export interface DashboardSignalAhead {
  listeners?: Promise<DashboardAutomationListener[]>
  recorded?: Promise<DashboardEventLogRow>
  defer?: DashboardDefer
}

export interface DashboardEventAsked {
  contact: DashboardContactRow | null
  known: DashboardEventRow | null
  listeners: Promise<DashboardAutomationListener[]>
}

export interface DashboardSignalHeard {
  report: DashboardSignalResult
  ready: DashboardAutomationRunRow[]
  soon: Set<string>
}

export interface DashboardSignalEar {
  id: string
  createdAt: number
  version: number
  exits: boolean
  waits: boolean
  starts: boolean
}

export interface DashboardSignalResult {
  started: number
  resumed: number
  exited: number
}

export interface DashboardRunPerson {
  email: string
  contact: DashboardContactRow | null
}

export interface DashboardRunSeed {
  automation: DashboardAutomationRow
  email: string
  contactId: string | null
  source: string
  data: Record<string, unknown>
  depth: number
  startAt?: number
}

export interface DashboardZonedSweep {
  time: string
  day: string
  last: string | null
  opened: number | null
  following: number | null
}

export interface DashboardAutomationSession {
  store: DashboardStore
  ports: DashboardPorts
  defer?: DashboardDefer
  telling: Promise<void>
  automations: Map<string, Promise<DashboardAutomationRow | null>>
  flows: Map<string, Promise<DashboardAutomationFlowRow | null>>
  domains: Map<string, Promise<DashboardDomainRow | null>>
  hooks: Map<string, Promise<DashboardWebhookRow[]>>
  topics: Map<string, Promise<DashboardTopicRow | null>>
  fallbacks: Map<string, Promise<Record<string, string>>>
  rooms: Map<string, Promise<number | null>>
  counts: Map<string, DashboardCountChange>
  inline: number
  asks: number
}

export interface DashboardCountChange {
  workspaceId: string
  automationId: string
  add: Record<string, number>
  lastRunAt: number | null
}

export interface DashboardStepFrame {
  session: DashboardAutomationSession
  automation: DashboardAutomationRow
  settings: DashboardAutomationSettings
  run: DashboardAutomationRunRow
  step: DashboardAutomationStep
  person: DashboardRunPerson
  now: number
}

export interface DashboardStepResult {
  move: DashboardStepMove
  outcome: DashboardStepOutcome
  detail: string
  to?: string | null
  until?: number
  waitKey?: string | null
  emailId?: string | null
  status?: DashboardRunStatus
  reason?: DashboardRunReason | null
  pause?: DashboardAutomationPauseReason
  limitId?: DashboardLimitId
  contactId?: string | null
  signals?: DashboardSignal[]
  loops?: Record<string, number>
  saved?: Record<string, string>
  patient?: boolean
}

export interface DashboardWallTime {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

export interface DashboardTickReport {
  swept: number
  released: number
  advanced: number
}

export interface DashboardRenderedEmail {
  subject: string
  html: string | null
  text: string | null
  templateId: string | null
}

export interface DashboardAutomationSend {
  at: number
  automationId: string | null
  emailId?: string
}

export interface DashboardAutomationSendsRow extends DashboardRow {
  sent: DashboardAutomationSend[]
}

export interface DashboardCapNote {
  address: string
  send: DashboardAutomationSend
}

export interface DashboardCapPrior {
  notes: DashboardCapNote[]
  from: number
}

export interface DashboardContactChange {
  firstName?: string
  lastName?: string
  status?: DashboardContactStatus
  properties?: Record<string, string | number | boolean | null>
  topics?: Record<string, DashboardTopicChoice | null>
}
