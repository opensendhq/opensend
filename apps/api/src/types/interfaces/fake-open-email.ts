import type { DashboardPlatformFetch } from '#api/types/types/dashboard-platform'

export interface FakeOpenEmailCall {
  method: string
  path: string
  query: Record<string, string>
  key: string
  deliveryId: string | null
  idempotencyKey: string | null
  body: Record<string, unknown>
}

export interface FakeOpenEmailWho {
  type: string
  domains?: string[]
  rights?: string[]
}

export interface FakeOpenEmailDomain {
  domain: string
  sendVerified: boolean
  sendHold: string | null
  sendOnly: boolean
  mxHost?: string | null
  receiveOnly?: boolean
}

export interface FakeOpenEmailHook {
  url: string
  secret: string | null
}

export interface FakeOpenEmailIdentity {
  id: string
  primaryAddress: string
  ephemeral: boolean
  discardIncoming: boolean
  messageWebhook: FakeOpenEmailHook | null
  eventWebhook: FakeOpenEmailHook | null
  made: string | null
  body: string
}

export interface FakeOpenEmailRoute {
  address: string
  destinationType: string
  mailboxId: string | null
}

export interface FakeOpenEmailPattern {
  id: number
  domain: string
  pattern: string
  destinationType: string
  mailboxId: string | null
}

export interface FakeOpenEmailSend {
  mailboxId: string
  deliveryId: string
  query: Record<string, string>
  body: Record<string, unknown>
}

export interface FakeOpenEmailEntry {
  pattern: string
  note: string | null
  createdAt: number
}

export interface FakeOpenEmailList {
  id: string
  name: string
  scopeKind: string
  scopeId: string
  direction: string
  verdict: string
  entries: FakeOpenEmailEntry[]
}

export interface FakeOpenEmailSuppression {
  address: string
  reason: string
  detail: string | null
  accountId: string | null
  firstEventAt: number
}

export interface FakeOpenEmailLimits {
  mailboxHour: number | null
  mailboxDay: number | null
  accountHour: number | null
  accountDay: number | null
}

export interface FakeOpenEmailState {
  calls: FakeOpenEmailCall[]
  key: string
  who: FakeOpenEmailWho
  accountId: string
  verificationToken: string
  sandbox: boolean
  down: boolean
  refuseHooks: boolean
  maxMailboxes: number | null
  creationsLeft: number | null
  maxEntries: number | null
  settling: string[]
  retryAfter: number
  published: string[]
  taken: string[]
  local: string[]
  verified: string[]
  domains: FakeOpenEmailDomain[]
  identities: FakeOpenEmailIdentity[]
  routes: FakeOpenEmailRoute[]
  patterns: FakeOpenEmailPattern[]
  sends: FakeOpenEmailSend[]
  answered: Record<string, string>
  spent: string[]
  counted: Record<string, number>
  limits: FakeOpenEmailLimits
  lists: FakeOpenEmailList[]
  suppressions: FakeOpenEmailSuppression[]
  faults: Record<string, string[]>
}

export interface FakeOpenEmailRefusal {
  status: number
  error: string
  extra?: Record<string, unknown>
  retryAfter?: number
}

export interface FakeOpenEmailRecord {
  kind: string
  type: string
  name: string
  value: string
  priority?: number
  purpose: string
  required: boolean
  ok?: boolean
  found?: string[]
}

export interface FakeOpenEmail {
  state: FakeOpenEmailState
  fetcher: DashboardPlatformFetch
  signed: (secret: string, payload: string) => Promise<Headers>
  publish: (domain: string, records: string) => void
  sent: () => FakeOpenEmailSend[]
  made: (route: string) => FakeOpenEmailCall[]
}
