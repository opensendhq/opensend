export interface FakePlatformRefusal {
  status: number
  code: string
  message: string
}

export interface FakePlatformCall {
  method: string
  origin: string
  path: string
  key: string
  idempotencyKey: string | null
  body: Record<string, unknown>
  at: number
}

export interface FakePlatformCount {
  label: string
  count: number
}

export interface FakePlatformRecipient {
  key: string
  status: string
}

export interface FakePlatformDomain {
  id: string
  workspace: string
  domain: string
  canSend: boolean
  unchecked: boolean
}

export interface FakePlatformHook {
  id: string
  workspace: string
  url: string
  secret: string
  eventTypes?: string[]
}

export interface FakePlatformRoute {
  id: string
  domainId: string
  pattern: string
  action: string
  webhookId: string | null
  enabled: boolean
}

export interface FakePlatformSuppression {
  object: string
  id: string
  workspace: string
  email: string
  reason: string
  detail: string | null
  removable: boolean
  createdAt: string
}

export interface FakePlatformZoneRecord {
  id: string
  name: string
  type: string
  content: string
  priority: number | null
  locked: boolean
  ours: string | null
  previous: string | null
}

export interface FakePlatformZone {
  id: string
  name: string
  active: boolean
  records: FakePlatformZoneRecord[]
}

export interface FakePlatformDnsAccount {
  id: string
  name: string | null
}

export interface FakePlatformDnsConnection {
  id: string
  workspace: string
  provider: string
  subject: string
  account: FakePlatformDnsAccount
  status: string
  zones: FakePlatformZone[]
  createdAt: string
}

export interface FakePlatformDnsHold {
  connectionId: string
  zoneId: string
  state: string
  syncedAt: string | null
  error: string | null
}

export interface FakePlatformDnsLeft {
  purpose: string
  name: string
  type: string
  content: string
  standing: string
  detail: string
}

export interface FakePlatformDnsCandidate {
  connection: FakePlatformDnsConnection
  zone: FakePlatformZone
}

export interface FakePlatformRecord {
  type: string
  name: string
  value: string
  priority: number | null
  purpose: string
  status: string | null
  found: string[] | null
  problem: FakePlatformRecordProblem | null
}

export interface FakePlatformRecordProblem {
  code: string
  message: string
}

export interface FakePlatformDetail {
  id: string
  domain: string
  records: FakePlatformRecord[]
}

export interface FakePlatformDnsContext {
  state: FakePlatformState
  call: FakePlatformCall
  workspace: string
  route: string
  id: string | undefined
  now: () => number
  next: (prefix: string) => string
  detailOf: (domain: FakePlatformDomain) => FakePlatformDetail
}

export interface FakePlatformKeyed {
  body: string
  answer: string
}

export interface FakePlatformDnsStart {
  workspace: string
  returnUrl: string | null
}

export interface FakePlatformDnsClaim {
  code: string
  workspace: string
}

export interface FakePlatformState {
  analyticsWithoutZones: boolean
  dnsConnections: FakePlatformDnsConnection[]
  dnsHolds: Record<string, FakePlatformDnsHold>
  dnsLeft: Record<string, FakePlatformDnsLeft[]>
  dnsConfigured: boolean
  dnsStarts: number
  dnsStarted: FakePlatformDnsStart[]
  dnsClaims: FakePlatformDnsClaim[]
  dnsReturnOrigins: string[]
  calls: FakePlatformCall[]
  profiles: Record<string, string>
  workspaces: Record<string, string>
  profilesMissing: boolean
  keys: Record<string, string>
  keyIds: Record<string, string>
  scopes: Record<string, string[]>
  hooks: FakePlatformHook[]
  domains: FakePlatformDomain[]
  routes: FakePlatformRoute[]
  emails: FakePlatformCall[]
  down: boolean
  refuseSend: FakePlatformRefusal | null
  joinsThreads: boolean
  rawMissing: boolean
  keyed: Record<string, FakePlatformKeyed>
  refuseProfiles: FakePlatformRefusal | null
  uncheckedDomains: boolean
  refuseHooks: FakePlatformRefusal | null
  refuseRecipients: string[]
  blockedRecipients: string[]
  refuseCancel: FakePlatformRefusal | null
  refuseAnalytics: FakePlatformRefusal | null
  outcomes: Record<string, string>
  suppressions: FakePlatformSuppression[]
  cancelled: string[]
  moved: Record<string, string>
}

export interface FakePlatform {
  state: FakePlatformState
  fetcher: typeof fetch
  signed: (secret: string, payload: string, at?: number) => Promise<Headers>
}
