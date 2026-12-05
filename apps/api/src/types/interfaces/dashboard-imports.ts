import type {
  DashboardContext,
  DashboardPorts,
  DashboardRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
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

export interface DashboardImportSource {
  id: DashboardImportSourceId
  check: () => Promise<void>
  found: () => Promise<DashboardSourceFound[]>
  domains: () => Promise<DashboardSourceDomain[]>
  suppressions: (after: string | null) => Promise<DashboardSourcePage<DashboardSourceSuppression>>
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
