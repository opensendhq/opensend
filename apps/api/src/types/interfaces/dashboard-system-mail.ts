import type {
  DashboardEnv,
  DashboardRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardSystemMailOutcome } from '#api/types/types/dashboard-sets'

export interface DashboardSystemLetterAction {
  label: string
  href: string
}

export interface DashboardSystemLetterFact {
  label: string
  value: string
  href?: string
}

export interface DashboardSystemLetter {
  id: string
  subject: string
  preview: string
  eyebrow: string
  title: string
  lines: string[]
  facts?: DashboardSystemLetterFact[]
  code?: string
  action?: DashboardSystemLetterAction
  notes: string[]
  hidden?: string[]
}

export interface DashboardSystemBrand {
  name: string
  home: string | null
  logo: string | null
  logoDark: string | null
  font: string | null
  mono: string | null
  dots: string | null
  dotsDark: string | null
}

export interface DashboardSystemShades {
  page: string
  card: string
  edge: string
  ink: string
  muted: string
  rule: string
  well: string
  button: string
  buttonInk: string
}

export interface DashboardSystemMailCopy {
  subject: string
  text: string
  html: string
}

export interface DashboardSystemLetterBody extends DashboardSystemMailCopy {
  letter: string
  kept: DashboardSystemMailCopy
}

export interface DashboardSystemMailRow extends DashboardRow, DashboardSystemMailCopy {
  letter: string
  aboutWorkspaceId: string | null
  to: string
  replyTo: string | null
  outcome: DashboardSystemMailOutcome
  failure: string | null
  providerId: string | null
  sent: number
  delivered: number
  delayed: number
  bounced: number
  complained: number
  failed: number
  suppressed: number
  opens: number
  clicks: number
  lastEventAt: number | null
}

export interface DashboardSystemMailSettling {
  outcome: DashboardSystemMailOutcome
  failure: string | null
  providerId: string | null
}

export interface DashboardSystemMailKeeper {
  keep: (row: DashboardSystemMailRow) => Promise<unknown>
  settle: (id: string, at: number, set: DashboardSystemMailSettling) => Promise<unknown>
}

export interface DashboardSystemMailEventFacts {
  detail: string | null
  url: string | null
  label: string | null
  client: string | null
  device: string | null
  os: string | null
  via: string | null
  country: string | null
  region: string | null
  city: string | null
  ip: string | null
  network: string | null
  timezone: string | null
  userAgent: string | null
  first: boolean | null
}

export interface DashboardSystemMailDelivery {
  payload: string
  headers: Headers
}

export interface DashboardSystemMailDeps {
  store: DashboardStore
  env: DashboardEnv
  now: () => number
}

export interface DashboardSystemMailEventRow extends DashboardRow, DashboardSystemMailEventFacts {
  type: string
  at: number
}

export interface DashboardSystemLetterSample {
  letter: DashboardSystemLetter
  values: Record<string, string>
  label?: string
}

export interface DashboardInvitationSlots {
  WORKSPACE: 'workspace'
  INVITER: 'inviter'
  LINK: 'link'
}

export interface DashboardSystemMailPreview {
  id: string
  file: string
  subject: string
  html: string
}
