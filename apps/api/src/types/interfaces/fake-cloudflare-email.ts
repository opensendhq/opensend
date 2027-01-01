import type { DashboardPlatformFetch } from '#api/types/types/dashboard-platform'
import type {
  FakeCloudflareReach,
  FakeCloudflareSubdomainAnswer,
} from '#api/types/types/fake-cloudflare-email'

export interface FakeCloudflareSubdomainAnswers {
  TOLD: 'told'
  IGNORED: 'ignored'
  REFUSED: 'refused'
}

export interface FakeCloudflareWords {
  SENDER: string
  LISTED: string
  PLAN: string
}

export interface FakeCloudflareCall {
  method: string
  path: string
  query: Record<string, string>
  token: string
  body: Record<string, unknown>
}

export interface FakeCloudflareZone {
  id: string
  name: string
  status: string
  accountId: string
  accountName: string
}

export interface FakeCloudflareRecord {
  type: string
  name: string
  content: string
  priority?: number
  ttl: number
}

export interface FakeCloudflareDnsError {
  code: string
  existing?: FakeCloudflareRecord
  missing?: FakeCloudflareRecord
  multiple?: FakeCloudflareRecord[]
}

export interface FakeCloudflareDns {
  status: string
  errors: FakeCloudflareDnsError[]
  repairs?: boolean
}

export interface FakeCloudflareSender {
  tag: string
  zoneId: string
  name: string
  enabled: boolean
  drops: boolean
}

export interface FakeCloudflareRouting {
  zoneId: string
  enabled: boolean
  status: string
  subaddress: boolean
  names: string[]
}

export interface FakeCloudflareMatcher {
  type: string
  field?: string
  value?: string
}

export interface FakeCloudflareAction {
  type: string
  value?: string[]
}

export interface FakeCloudflareRuleBody {
  name: string
  enabled: boolean
  matchers: FakeCloudflareMatcher[]
  actions: FakeCloudflareAction[]
}

export interface FakeCloudflareRule extends FakeCloudflareRuleBody {
  id: string
  zoneId: string
}

export interface FakeCloudflareMessage {
  body: unknown
  attempts: number
  delaySeconds: number | null
}

export interface FakeCloudflareConsumer {
  id: string
  script: string
  settings: unknown
}

export interface FakeCloudflareQueue {
  id: string
  name: string
  accountId: string
  consumers: FakeCloudflareConsumer[]
  messages: FakeCloudflareMessage[]
}

export interface FakeCloudflareBinding {
  type: string
  name: string
  text?: string
}

export interface FakeCloudflareWorker {
  name: string
  accountId: string
  script: string
  date: string
  bindings: FakeCloudflareBinding[]
}

export interface FakeCloudflareSubscription {
  id: string
  accountId: string
  name: string
  enabled: boolean
  zoneId: string
  domain: string
  queueId: string
  events: string[]
}

export interface FakeCloudflareScope {
  type: string
  value?: string
}

export interface FakeCloudflareSuppression {
  id: string
  accountId: string
  email: string
  reason: string
  readOnly: boolean
  note: string | null
  createdAt: number
  expiresAt: number | null
  scope: FakeCloudflareScope
}

export interface FakeCloudflareSend {
  accountId: string
  messageId: string
  body: Record<string, unknown>
}

export interface FakeCloudflareFault {
  status: number
  code: number | null
  message?: string
  retryAfter?: number
  lost?: boolean
  untaken?: boolean
}

export interface FakeCloudflareRefusal {
  status: number
  code?: number | null
  message: string
  retryAfter?: number
}

export interface FakeCloudflareState {
  calls: FakeCloudflareCall[]
  asked: number[]
  shutUntil: number
  token: string
  lacking: string[]
  barredFrom: string
  down: boolean
  silent: string[]
  zones: FakeCloudflareZone[]
  senders: FakeCloudflareSender[]
  dns: Record<string, FakeCloudflareDns>
  routings: FakeCloudflareRouting[]
  foreignMx: string[]
  subdomains: FakeCloudflareSubdomainAnswer
  zoneTold: boolean
  rules: FakeCloudflareRule[]
  catchAlls: Record<string, FakeCloudflareRuleBody>
  spreading: number
  queues: FakeCloudflareQueue[]
  workers: FakeCloudflareWorker[]
  subscriptions: FakeCloudflareSubscription[]
  suppressions: FakeCloudflareSuppression[]
  lists: number[]
  listsOften: string
  balking: string[]
  mode: string
  standing: string
  verified: string[]
  local: string[]
  quietDrops: boolean
  dead: string[]
  sends: FakeCloudflareSend[]
  faults: FakeCloudflareFault[]
}

export interface FakeCloudflareTold {
  messageId: string
  sender: string
  recipient: string
  subject?: string
  eventId?: string
  at?: number
  [part: string]: unknown
}

export interface FakeCloudflarePumped {
  acked: number
  retried: number
}

export interface FakeCloudflareMail {
  from: string
  to: string
  raw: string
}

export interface FakeCloudflareArrival {
  taken: boolean
  rejected: string | null
  failed: string | null
}

export interface FakeCloudflareQueued {
  body: unknown
  attempts: number
  ack: () => void
  retry: (options?: FakeCloudflareRetry) => void
}

export interface FakeCloudflareRetry {
  delaySeconds?: number
}

export interface FakeCloudflareBatch {
  messages: FakeCloudflareQueued[]
}

export interface FakeCloudflareIncoming {
  from: string
  to: string
  raw: ReadableStream<Uint8Array>
  setReject: (reason: string) => void
}

export interface FakeCloudflareHandlers {
  queue: (batch: FakeCloudflareBatch, env: Record<string, string>) => Promise<void>
  email: (message: FakeCloudflareIncoming, env: Record<string, string>) => Promise<void>
}

export interface FakeCloudflareModule {
  default: FakeCloudflareHandlers
  reachedBy: (reach: FakeCloudflareReach, now: () => number) => void
}

export interface FakeCloudflareEmail {
  state: FakeCloudflareState
  fetcher: DashboardPlatformFetch
  reachedBy: (reach: FakeCloudflareReach | null) => void
  zone: (name: string, more?: Partial<FakeCloudflareZone>) => FakeCloudflareZone
  made: (route: string) => FakeCloudflareCall[]
  tell: (kind: string, told: FakeCloudflareTold) => number
  pump: () => Promise<FakeCloudflarePumped>
  arrive: (mail: FakeCloudflareMail) => Promise<FakeCloudflareArrival>
}
