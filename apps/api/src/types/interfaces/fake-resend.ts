import type { DashboardPorts } from '#api/types/interfaces/dashboard'
import type {
  ResendApiKeyWire,
  ResendAutomationWire,
  ResendBroadcastWire,
  ResendContactWire,
  ResendDomainWire,
  ResendEventWire,
  ResendInboxAgentWire,
  ResendInboxLabelWire,
  ResendInboxWire,
  ResendNamedWire,
  ResendPropertyWire,
  ResendSuppressionWire,
  ResendTemplateWire,
  ResendTopicWire,
  ResendValueWire,
  ResendWebhookWire,
} from '#api/types/interfaces/dashboard-imports'
import type { DashboardKeyAccessLevel } from '#api/types/types/dashboard-sets'

export interface FakeResendCall {
  path: string
  token: string
}

export interface FakeResendContact extends ResendContactWire {
  segments: string[]
  properties?: Record<string, ResendValueWire>
  topics?: Record<string, string>
}

export interface FakeResendInbox extends ResendInboxWire {
  labels: ResendInboxLabelWire[]
  agent: ResendInboxAgentWire
}

export interface FakeResendAccount {
  apiKeys: ResendApiKeyWire[]
  domains: ResendDomainWire[]
  segments: ResendNamedWire[]
  contacts: FakeResendContact[]
  templates: ResendTemplateWire[]
  broadcasts: ResendBroadcastWire[]
  webhooks: ResendWebhookWire[]
  suppressions: ResendSuppressionWire[]
  topics: ResendTopicWire[]
  contactProperties: ResendPropertyWire[]
  automations: ResendAutomationWire[]
  events: ResendEventWire[]
  inboxes: FakeResendInbox[]
}

export interface FakeResendState {
  keys: Record<string, DashboardKeyAccessLevel>
  down: boolean
  busy: number
  account: FakeResendAccount
}

export interface FakeResend {
  state: FakeResendState
  calls: FakeResendCall[]
  read: DashboardPorts['read']
}

export interface FakeResendAnswer {
  status: number
  body: unknown
}

export interface FakeResendRoute {
  pattern: RegExp
  answer: (account: FakeResendAccount, id: string, query: URLSearchParams) => unknown
}
