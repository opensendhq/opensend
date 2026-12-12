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

export interface FakePlatformState {
  calls: FakePlatformCall[]
  workspaces: Record<string, string>
  keys: Record<string, string>
  keyIds: Record<string, string>
  scopes: Record<string, string[]>
  hooks: FakePlatformHook[]
  domains: FakePlatformDomain[]
  routes: FakePlatformRoute[]
  emails: FakePlatformCall[]
  down: boolean
  refuseSend: FakePlatformRefusal | null
  refuseWorkspaces: FakePlatformRefusal | null
  refuseHooks: FakePlatformRefusal | null
  refuseRecipients: string[]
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
