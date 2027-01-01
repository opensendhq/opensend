import type {
  DashboardContext,
  DashboardPorts,
  DashboardRow,
  DashboardStore,
  DashboardTemplateRow,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardAutomationStep,
  DashboardAutomationTrigger,
  DashboardCondition,
} from '#api/types/interfaces/dashboard-automations'
import type {
  DashboardInboxAgent,
  DashboardInboxLabel,
} from '#api/types/interfaces/dashboard-inboxes'
import type {
  DashboardConditionMatch,
  DashboardDurationUnit,
} from '#api/types/types/dashboard-automations'
import type { DashboardImportReport } from '#api/types/types/dashboard-imports'
import type {
  DashboardPropertyType,
  DashboardTopicChoice,
  DashboardTopicVisibility,
} from '#api/types/types/dashboard-people'
import type {
  DashboardImportResource,
  DashboardImportSourceId,
  DashboardImportStatus,
  DashboardSuppressionReason,
} from '#api/types/types/dashboard-sets'

export interface DashboardImportNote {
  name: string
  reason: string
  domainId?: string | null
}

export interface DashboardImportCount {
  found: number
  created: number
  reused: number
  skipped: number
  notes: DashboardImportNote[]
}

export interface DashboardImportCursor {
  after: string | null
  part: number
}

export interface DashboardImportRow extends DashboardRow {
  source: DashboardImportSourceId
  status: DashboardImportStatus
  resources: DashboardImportResource[]
  step: DashboardImportResource | null
  cursor: DashboardImportCursor
  report: DashboardImportReport
  credential: string | null
  startedBy: string
  lastError: string | null
  attempts: number
  dueAt: number | null
  startedAt: number | null
  finishedAt: number | null
}

export interface DashboardImportRefRow extends DashboardRow {
  source: DashboardImportSourceId
  kind: DashboardImportResource
  externalId: string
  localId: string
  importId: string
}

export interface DashboardVaultPort {
  seal: (plain: string) => Promise<string>
  open: (sealed: string | null) => Promise<string | null>
}

export interface DashboardImportKnown {
  done: boolean
  localId: string | null
}

export interface DashboardImportBudget {
  calls: number
  callsMax: number
  deadline: number
}

export interface DashboardSourcePage<Item> {
  items: Item[]
  next: string | null
}

export interface DashboardSourceFound {
  resource: DashboardImportResource
  count: number
  more: boolean
}

export interface DashboardSourceDomain {
  id: string
  name: string
  region: string
  openTracking: boolean | null
  clickTracking: boolean | null
}

export interface DashboardSourceSuppression {
  id: string | null
  email: string
  reason: DashboardSuppressionReason
}

export interface DashboardSourceSegment {
  id: string
  name: string
}

export interface DashboardSourceContact {
  id: string
  email: string
  firstName: string
  lastName: string
  subscribed: boolean
}

export interface DashboardSourceRef {
  id: string
  name: string
}

export interface DashboardSourceBroadcastRef extends DashboardSourceRef {
  draft: boolean
}

export interface DashboardSourceTemplate {
  id: string
  name: string
  alias: string
  subject: string
  html: string
  text: string | null
  from: string
  replyTo: string
  defaults: Record<string, string>
  published: boolean
  warnings: string[]
}

export interface DashboardSourceProperty {
  id: string
  key: string
  type: DashboardPropertyType
  fallback: string | number | boolean | null
}

export interface DashboardSourceTopic {
  id: string
  name: string
  description: string
  defaultSubscription: DashboardTopicChoice
  visibility: DashboardTopicVisibility
}

export interface DashboardSourceBroadcast {
  id: string
  name: string
  segmentId: string | null
  topicId: string | null
  subject: string
  from: string
  replyTo: string
  html: string | null
  text: string | null
  draft: boolean
  warnings: string[]
}

export interface DashboardSourceWebhook {
  id: string
  url: string
  events: string[] | null
  enabled: boolean
  secret: string | null
}

export interface DashboardSourceKey {
  name: string
  lastUsedAt: string | null
}

export interface DashboardSourceInbox {
  id: string
  address: string
  name: string
  fromName: string
}

export interface DashboardSourceInboxSettings {
  labels: Omit<DashboardInboxLabel, 'createdAt'>[]
  agent: DashboardInboxAgent
  forwarding: boolean
}

export interface DashboardSourceEvent {
  id: string
  name: string
  schema: Record<string, string>
}

export interface DashboardSourceStep {
  key: string
  type: string
  config: ResendStepConfigWire
}

export interface DashboardSourceConnection {
  from: string
  to: string
  type: string
}

export interface DashboardSourceAutomation {
  id: string
  name: string
  status: string
  steps: DashboardSourceStep[]
  connections: DashboardSourceConnection[]
}

export interface DashboardImportFlowRefs {
  template: (ref: string) => Promise<DashboardTemplateRow | null>
  audience: (segmentId: string) => Promise<string | null>
  topic: (topicId: string) => Promise<string | null>
}

export interface DashboardImportFlowWork {
  ids: Map<string, string>
  waits: string[]
  problems: string[]
  notes: string[]
}

export interface DashboardImportFlow {
  trigger: DashboardAutomationTrigger
  steps: DashboardAutomationStep[]
  notes: string[]
  problem: string | null
}

export interface DashboardImportConditions {
  match: DashboardConditionMatch
  conditions: DashboardCondition[]
}

export interface DashboardImportDuration {
  amount: number
  unit: DashboardDurationUnit
}

export interface DashboardImportWaited {
  event: string
  field: string
}

export interface DashboardImportTarget {
  kind: DashboardCondition['kind']
  field?: string
  event?: string
}

export interface DashboardImportSource {
  id: DashboardImportSourceId
  check: () => Promise<void>
  found: () => Promise<DashboardSourceFound[]>
  domains: () => Promise<DashboardSourceDomain[]>
  suppressions: (
    after: string | null,
    limit?: number,
  ) => Promise<DashboardSourcePage<DashboardSourceSuppression>>
  segments: () => Promise<DashboardSourceSegment[]>
  contacts: (
    segmentId: string | null,
    after: string | null,
    limit?: number,
  ) => Promise<DashboardSourcePage<DashboardSourceContact>>
  properties: () => Promise<DashboardSourceProperty[]>
  topics: () => Promise<DashboardSourceTopic[]>
  contactValues: (id: string) => Promise<Record<string, string | number | boolean>>
  contactTopics: (id: string) => Promise<Record<string, DashboardTopicChoice>>
  templates: (after: string | null) => Promise<DashboardSourcePage<DashboardSourceRef>>
  template: (id: string) => Promise<DashboardSourceTemplate>
  broadcasts: (after: string | null) => Promise<DashboardSourcePage<DashboardSourceBroadcastRef>>
  broadcast: (id: string) => Promise<DashboardSourceBroadcast>
  webhooks: () => Promise<DashboardSourceWebhook[]>
  apiKeys: () => Promise<DashboardSourceKey[]>
  events: (after: string | null) => Promise<DashboardSourcePage<DashboardSourceEvent>>
  automations: (after: string | null) => Promise<DashboardSourcePage<DashboardSourceRef>>
  automation: (id: string) => Promise<DashboardSourceAutomation | null>
  inboxes: (after: string | null) => Promise<DashboardSourcePage<DashboardSourceInbox>>
  inboxSettings: (id: string) => Promise<DashboardSourceInboxSettings>
}

export interface DashboardImportRun {
  job: DashboardImportRow
  context: DashboardContext
  store: DashboardStore
  ports: DashboardPorts
  source: DashboardImportSource
  budget: DashboardImportBudget
  segments: DashboardSourceSegment[] | null
}

export interface ResendListWire<Item> {
  data?: Item[] | null
  has_more?: boolean | null
}

export interface ResendIdWire {
  id?: string | null
}

export interface ResendDomainWire extends ResendIdWire {
  name?: string | null
  region?: string | null
  open_tracking?: boolean | null
  click_tracking?: boolean | null
}

export interface ResendNamedWire extends ResendIdWire {
  name?: string | null
}

export interface ResendContactWire extends ResendIdWire {
  email?: string | null
  first_name?: string | null
  last_name?: string | null
  unsubscribed?: boolean | null
}

export interface ResendPropertyWire extends ResendIdWire {
  key?: string | null
  type?: string | null
  fallback_value?: string | number | boolean | null
}

export interface ResendTopicWire extends ResendNamedWire {
  description?: string | null
  default_subscription?: string | null
  visibility?: string | null
  subscription?: string | null
}

export interface ResendValueWire {
  type?: string | null
  value?: unknown
}

export interface ResendContactOneWire extends ResendContactWire {
  properties?: Record<string, ResendValueWire | null> | null
}

export interface ResendSuppressionWire extends ResendIdWire {
  email?: string | null
  origin?: string | null
}

export interface ResendVariableWire {
  key?: string | null
  fallback_value?: string | number | null
}

export interface ResendTemplateWire extends ResendNamedWire {
  alias?: string | null
  status?: string | null
  subject?: string | null
  html?: string | null
  text?: string | null
  from?: string | null
  reply_to?: string[] | string | null
  variables?: ResendVariableWire[] | null
}

export interface ResendBroadcastWire extends ResendNamedWire {
  segment_id?: string | null
  audience_id?: string | null
  topic_id?: string | null
  status?: string | null
  subject?: string | null
  html?: string | null
  text?: string | null
  from?: string | null
  reply_to?: string[] | string | null
}

export interface ResendWebhookWire extends ResendIdWire {
  endpoint?: string | null
  status?: string | null
  events?: string[] | null
  signing_secret?: string | null
}

export interface ResendApiKeyWire extends ResendNamedWire {
  last_used_at?: string | null
}

export interface ResendRuleWire {
  type?: string | null
  field?: string | null
  operator?: string | null
  value?: unknown
  rules?: ResendRuleWire[] | null
}

export interface ResendTemplateRefWire {
  id?: string | null
  variables?: Record<string, unknown> | null
}

export interface ResendStepConfigWire extends ResendRuleWire {
  event_name?: string | null
  duration?: string | null
  timeout?: string | null
  filter_rule?: ResendRuleWire | null
  template?: ResendTemplateRefWire | null
  from?: string | null
  subject?: string | null
  reply_to?: string[] | string | null
  topic_id?: string | null
  segment_id?: string | null
  first_name?: unknown
  last_name?: unknown
  unsubscribed?: unknown
  properties?: Record<string, unknown> | null
}

export interface ResendStepWire {
  key?: string | null
  type?: string | null
  config?: ResendStepConfigWire | null
}

export interface ResendConnectionWire {
  from?: string | null
  to?: string | null
  type?: string | null
}

export interface ResendAutomationWire extends ResendNamedWire {
  status?: string | null
  created_at?: string | null
  updated_at?: string | null
  steps?: ResendStepWire[] | null
  connections?: ResendConnectionWire[] | null
}

export interface ResendEventWire extends ResendNamedWire {
  schema?: Record<string, unknown> | null
  created_at?: string | null
  updated_at?: string | null
}

export interface ResendInboxWire extends ResendNamedWire {
  email_address?: string | null
  from_name?: string | null
  receiving_address?: string | null
}

export interface ResendInboxLabelWire extends ResendNamedWire {
  color?: string | null
}

export interface ResendInboxAgentWire extends ResendIdWire {
  instructions?: string | null
  tone?: string | null
  actions?: string[] | null
}

export interface ResendStepTypes {
  TRIGGER: 'trigger'
  CONDITION: 'condition'
  DELAY: 'delay'
  WAIT_FOR_EVENT: 'wait_for_event'
  SEND_EMAIL: 'send_email'
  ADD_TO_SEGMENT: 'add_to_segment'
  CONTACT_UPDATE: 'contact_update'
  CONTACT_DELETE: 'contact_delete'
}

export interface ResendConnectionTypes {
  DEFAULT: 'default'
  CONDITION_MET: 'condition_met'
  CONDITION_NOT_MET: 'condition_not_met'
  EVENT_RECEIVED: 'event_received'
  TIMEOUT: 'timeout'
}

export interface ResendRuleTypes {
  RULE: 'rule'
  AND: 'and'
  OR: 'or'
}

export interface ResendFieldScopes {
  EVENT: 'event'
  CONTACT: 'contact'
  WAIT_EVENTS: 'wait_events'
}
