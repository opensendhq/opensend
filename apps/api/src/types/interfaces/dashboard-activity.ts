import type { DashboardRow } from '#api/types/interfaces/dashboard'
import type { DashboardVisitClient } from '#api/types/interfaces/dashboard-visits'
import type {
  DashboardActivityKind,
  DashboardActivityOutcome,
  DashboardActivityWay,
} from '#api/types/types/dashboard-activity'
import type { DashboardVisitSurface } from '#api/types/types/dashboard-visits'

export interface DashboardActivityKinds {
  PAGE: 'page'
  QUERY: 'query'
  CLICK: 'click'
  SUBMIT: 'submit'
  ACTION: 'action'
}

export interface DashboardActivityWays {
  DASHBOARD: 'dashboard'
  API: 'api'
  MCP: 'mcp'
}

export interface DashboardActivityOutcomes {
  DONE: 'done'
  REFUSED: 'refused'
  FAILED: 'failed'
}

export interface DashboardActivityTarget {
  tag: string | null
  role: string | null
  label: string | null
  href: string | null
  name: string | null
  elementId: string | null
  type: string | null
  checked: boolean | null
  fields: string[] | null
}

export interface DashboardActivityPlace {
  ip: string | null
  countryCode: string | null
  regionName: string | null
  city: string | null
  timezone: string | null
  asnName: string | null
  userAgent: string
}

export interface DashboardActivityWhere extends DashboardActivityPlace, DashboardVisitClient {}

export interface DashboardActivityRow extends DashboardRow, DashboardActivityWhere {
  userId: string
  kind: DashboardActivityKind
  name: string
  activeWorkspaceId: string | null
  path: string | null
  query: string | null
  title: string | null
  surface: DashboardVisitSurface | null
  via: DashboardActivityWay | null
  target: DashboardActivityTarget | null
  subjectId: string | null
  outcome: DashboardActivityOutcome | null
  details: Record<string, unknown> | null
  visitId: string | null
  viewId: string | null
  tabId: string | null
  sequence: number | null
  clientAt: number | null
}

export interface DashboardActivityTargetInput {
  tag?: string
  role?: string
  label?: string
  href?: string
  name?: string
  elementId?: string
  type?: string
  checked?: boolean
  fields?: string[]
  x?: number
  y?: number
  button?: number
  keys?: string[]
}

export interface DashboardActivityEventInput {
  kind: DashboardActivityKind
  at: number
  sequence?: number
  path: string
  query?: string
  from?: string
  title?: string
  viewId?: string
  tabId?: string
  target?: DashboardActivityTargetInput
}

export interface DashboardActivityInput {
  events: DashboardActivityEventInput[]
  workspaceId?: string
}

export interface DashboardActivityPage {
  query: string | null
  title: string | null
  viewId: string | null
  tabId: string | null
}

export interface DashboardActivityAction {
  method: string
  effect: string
  input: unknown
  startedAt: number
  outcome: DashboardActivityOutcome
  output?: unknown
  errorCode?: string | null
  errorMessage?: string | null
}

export interface DashboardActivityIds {
  id: string
  userId: string
  workspaceId: string | null
  now: number
}

export interface DashboardActivityLimits {
  text: number
  entries: number
}

export interface DashboardActivityLogEvents {
  UNRECORDED: string
  ACTION_UNRECORDED: string
}
