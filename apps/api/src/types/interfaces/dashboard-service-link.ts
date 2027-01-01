import type {
  DashboardPlatformLinkRow,
  DashboardPorts,
  DashboardStore,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'

export interface DashboardTurnstile {
  <Answer>(work: () => Promise<Answer>): Promise<Answer | null>
}

export interface DashboardTurns {
  <Answer>(key: string, work: () => Promise<Answer>): Promise<Answer>
}

export interface DashboardRecentMap<Value> {
  get: (key: string) => Value | null
  values: () => Value[]
  set: (key: string, value: Value) => void
}

export interface DashboardRequestPaceOptions {
  now: () => number
  windowMs: number
  slices: number
}

export interface DashboardRequestPace {
  noted: () => void
  made: () => number
}

export interface DashboardServicePause {
  until: number
  reason: string
}

export interface DashboardSendTrace {
  from: string
  recipients: string[]
  subject: string
}

export interface DashboardSendAsked {
  id: string
  place: string
  asked: boolean
  heard: boolean
  trace: DashboardSendTrace | null
}

export interface DashboardOpenSend {
  asked: boolean
  since: number
  triedAt: number
  tries: number
  flying: boolean
  detail: string
  messageId: string | null
  heardAt: number
  tell: (() => void) | null
  trace: DashboardSendTrace | null
}

export interface DashboardKnownSend {
  at: number
  result: DashboardTransportResult
}

export interface DashboardSendPlace {
  asking: Promise<boolean> | null
  at: number
  there: boolean
  since: number | null
  silent: number
  silentAt: number
  detail: string
}

export interface DashboardSendReport {
  sender: string
  recipient: string
  subject: string | null
  at: number
}

export interface DashboardServiceSendsOptions {
  now: DashboardPorts['now']
  wait: DashboardPorts['sleep']
  probe: (place: string) => Promise<boolean>
}

export interface DashboardServiceSends {
  of: (id: string) => DashboardTransportResult | null
  once: (
    asked: DashboardSendAsked,
    send: () => Promise<DashboardTransportResult>,
  ) => Promise<DashboardTransportResult>
  reaches: (place: string, after: number) => Promise<boolean>
  told: (id: string, messageId: string, at: number) => void
  holderOf: (messageId: string) => string | null
  like: (report: DashboardSendReport) => string[]
  holds: (id: string) => boolean
  isLeaving: (id: string) => boolean
  resumed: (id: string, since: number, trace: DashboardSendTrace) => void
}

export interface DashboardServiceFailure {
  code: string
  message: string
  unreachable: boolean
}

export interface DashboardServiceLinkOptions {
  store: DashboardStore
  now: () => number
  mark: string
  prepared: (link: DashboardPlatformLinkRow) => Promise<Partial<DashboardPlatformLinkRow>>
  complete: (link: DashboardPlatformLinkRow) => boolean
  failureOf: (error: unknown) => DashboardServiceFailure
  reasonOf: (code: string) => string
  refusedNoted: (link: DashboardPlatformLinkRow, refusal: string) => void
}

export interface DashboardServiceLinks {
  linkOf: (workspaceId: string) => Promise<DashboardPlatformLinkRow | null>
  linked: (workspaceId: string) => Promise<DashboardPlatformLinkRow>
  noted: (workspaceId: string, refusal: string | null) => Promise<void>
  renewed: (workspaceId: string) => Promise<DashboardPlatformLinkRow>
  release: (workspaceId: string) => Promise<void>
}
