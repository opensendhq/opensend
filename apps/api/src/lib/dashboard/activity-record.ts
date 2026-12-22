import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_GLOBAL_SCOPE, DASHBOARD_USER_AGENT_HEADER } from '#api/constants/dashboard'
import {
  DASHBOARD_ACTIVITY_DATA_MAX,
  DASHBOARD_ACTIVITY_DEEPER,
  DASHBOARD_ACTIVITY_DEPTH_MAX,
  DASHBOARD_ACTIVITY_HIDDEN,
  DASHBOARD_ACTIVITY_KINDS,
  DASHBOARD_ACTIVITY_LIMITS,
  DASHBOARD_ACTIVITY_LOG_EVENTS,
  DASHBOARD_ACTIVITY_LOG_SCOPE,
  DASHBOARD_ACTIVITY_MORE,
  DASHBOARD_ACTIVITY_NO_PLACE,
  DASHBOARD_ACTIVITY_OUTCOMES,
  DASHBOARD_ACTIVITY_TOO_LARGE,
  DASHBOARD_ACTIVITY_UNRECORDED_METHODS,
  DASHBOARD_ACTIVITY_WAYS,
  dashboardActivityHides,
} from '#api/constants/dashboard-activity'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_ID_PREFIXES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_VISIT_AGENT_MAX, dashboardVisitClient } from '#api/constants/dashboard-visits'
import { DashboardError } from '#api/lib/dashboard/errors'
import { edgePlaceOf, visitAddressOf } from '#api/lib/dashboard/visit-place'
import { isMcpPath } from '#api/lib/dashboard/mcp-route'
import { createLog } from '#api/lib/log'
import type { DashboardActor, DashboardContext } from '#api/types/interfaces/dashboard'
import type {
  DashboardActivityAction,
  DashboardActivityLimits,
  DashboardActivityPage,
  DashboardActivityRow,
  DashboardActivityWhere,
} from '#api/types/interfaces/dashboard-activity'
import type { DashboardVisitRow } from '#api/types/interfaces/dashboard-visits'
import type { DashboardActivityWay } from '#api/types/types/dashboard-activity'

const log = createLog(DASHBOARD_ACTIVITY_LOG_SCOPE)

export const activityWayOf = (path: string): DashboardActivityWay => {
  if (path === API_PATHS.DASHBOARD_TRPC || path.startsWith(`${API_PATHS.DASHBOARD_TRPC}/`)) {
    return DASHBOARD_ACTIVITY_WAYS.DASHBOARD
  }
  return isMcpPath(path) ? DASHBOARD_ACTIVITY_WAYS.MCP : DASHBOARD_ACTIVITY_WAYS.API
}

export const activityWhereOf = (request: Request | undefined): DashboardActivityWhere => {
  if (!request) return DASHBOARD_ACTIVITY_NO_PLACE
  const agent = (request.headers.get(DASHBOARD_USER_AGENT_HEADER) ?? '')
    .trim()
    .slice(0, DASHBOARD_VISIT_AGENT_MAX)
  const edge = edgePlaceOf(request)
  return {
    ip: visitAddressOf(request),
    countryCode: edge?.countryCode ?? null,
    regionName: edge?.regionName ?? null,
    city: edge?.city ?? null,
    timezone: edge?.timezone ?? null,
    asnName: edge?.asnName ?? null,
    userAgent: agent,
    ...dashboardVisitClient(agent),
  }
}

const keptWithin = (value: unknown, limits: DashboardActivityLimits, depth: number): unknown => {
  if (typeof value === 'string') {
    return value.length > limits.text ? `${value.slice(0, limits.text)}${DASHBOARD_ACTIVITY_MORE}` : value
  }
  if (value === null || typeof value === 'boolean') return value
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString()
  if (typeof value !== 'object') return null
  if (depth >= DASHBOARD_ACTIVITY_DEPTH_MAX) return DASHBOARD_ACTIVITY_DEEPER
  if (Array.isArray(value)) {
    const kept = value
      .slice(0, limits.entries)
      .map((entry: unknown) => keptWithin(entry, limits, depth + 1))
    return value.length > limits.entries ? [...kept, DASHBOARD_ACTIVITY_MORE] : kept
  }
  const entries = Object.entries(value)
  const kept: Record<string, unknown> = {}
  for (const [name, entry] of entries.slice(0, limits.entries)) {
    kept[name] = dashboardActivityHides(name)
      ? DASHBOARD_ACTIVITY_HIDDEN
      : keptWithin(entry, limits, depth + 1)
  }
  if (entries.length > limits.entries) kept[DASHBOARD_ACTIVITY_MORE] = entries.length
  return kept
}

export const activityDataOf = (value: unknown): unknown => {
  for (const limits of DASHBOARD_ACTIVITY_LIMITS) {
    const kept = keptWithin(value, limits, 0)
    if ((JSON.stringify(kept) ?? '').length <= DASHBOARD_ACTIVITY_DATA_MAX) return kept
  }
  return DASHBOARD_ACTIVITY_TOO_LARGE
}

const textAt = (value: unknown, name: string): string | null => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const held: unknown = Reflect.get(value, name)
  return typeof held === 'string' && held ? held : null
}

const personOf = (actor: DashboardActor): string | null => {
  if (actor.kind === DASHBOARD_ACTOR_KINDS.SESSION) return actor.userId
  if (actor.kind === DASHBOARD_ACTOR_KINDS.KEY) return actor.personId ?? null
  return null
}

export const actionIsRecorded = (effect: string, method: string, done: boolean): boolean =>
  effect !== DASHBOARD_EFFECTS.READ &&
  !(done && DASHBOARD_ACTIVITY_UNRECORDED_METHODS.includes(method))

export const actionOutcomeOf = (
  cause: unknown,
): Pick<DashboardActivityAction, 'outcome' | 'errorCode' | 'errorMessage'> => {
  const known = cause instanceof DashboardError && cause.kind !== DASHBOARD_ERROR_CODES.INTERNAL_ERROR
  return {
    outcome: known ? DASHBOARD_ACTIVITY_OUTCOMES.REFUSED : DASHBOARD_ACTIVITY_OUTCOMES.FAILED,
    errorCode: cause instanceof DashboardError ? cause.code : null,
    errorMessage: cause instanceof Error ? cause.message.slice(0, DASHBOARD_VISIT_AGENT_MAX) : null,
  }
}

export const actionRowOf = (
  context: DashboardContext,
  action: DashboardActivityAction,
): DashboardActivityRow | null => {
  const { actor, ports } = context
  const userId = personOf(actor)
  if (ports.selfHosted || !userId) return null
  if (!actionIsRecorded(action.effect, action.method, action.outcome === DASHBOARD_ACTIVITY_OUTCOMES.DONE)) {
    return null
  }
  const now = ports.now()
  return {
    id: ports.id(DASHBOARD_ID_PREFIXES.ACTIVITY),
    workspaceId: DASHBOARD_GLOBAL_SCOPE,
    createdAt: now,
    updatedAt: now,
    userId,
    kind: DASHBOARD_ACTIVITY_KINDS.ACTION,
    name: action.method,
    activeWorkspaceId: actor.workspaceId,
    path: null,
    query: null,
    title: null,
    surface: null,
    via: context.via ?? null,
    target: null,
    subjectId: textAt(action.output, 'id') ?? textAt(action.input, 'id'),
    outcome: action.outcome,
    details: {
      effect: action.effect,
      input: activityDataOf(action.input ?? null),
      resultObject: textAt(action.output, 'object'),
      errorCode: action.errorCode ?? null,
      errorMessage: action.errorMessage ?? null,
      durationMs: Math.max(0, now - action.startedAt),
      keyId: actor.keyId,
      keyName: actor.kind === DASHBOARD_ACTOR_KINDS.KEY ? actor.name : null,
      role: actor.role,
      mode: actor.mode,
    },
    visitId: null,
    viewId: null,
    tabId: null,
    sequence: null,
    clientAt: null,
    ...activityWhereOf(context.request),
  }
}

export const recordAction = async (
  context: DashboardContext,
  action: DashboardActivityAction,
): Promise<void> => {
  try {
    const row = actionRowOf(context, action)
    if (row) await context.store.insert(DASHBOARD_COLLECTIONS.ACTIVITY, row)
  } catch (error) {
    log.warn(DASHBOARD_ACTIVITY_LOG_EVENTS.ACTION_UNRECORDED, {
      method: action.method,
      error: error instanceof Error ? error.message : String(error),
    })
  }
}

export const noteAction = (context: DashboardContext, action: DashboardActivityAction): Promise<void> => {
  if (!actionIsRecorded(action.effect, action.method, action.outcome === DASHBOARD_ACTIVITY_OUTCOMES.DONE)) {
    return Promise.resolve()
  }
  const work = recordAction(context, action)
  if (!context.defer) return work
  context.defer(work)
  return Promise.resolve()
}

export const pageActivityOf = (
  visit: DashboardVisitRow,
  userId: string,
  page: DashboardActivityPage,
): DashboardActivityRow => ({
  id: `${DASHBOARD_ID_PREFIXES.ACTIVITY}_${visit.id}`,
  workspaceId: DASHBOARD_GLOBAL_SCOPE,
  createdAt: visit.createdAt,
  updatedAt: visit.updatedAt,
  userId,
  kind: DASHBOARD_ACTIVITY_KINDS.PAGE,
  name: visit.path,
  activeWorkspaceId: null,
  path: visit.path,
  query: page.query,
  title: page.title,
  surface: visit.surface,
  via: null,
  target: null,
  subjectId: null,
  outcome: null,
  details: {
    entry: visit.entry,
    previousPath: visit.previousPath,
    referrer: visit.referrer,
  },
  visitId: visit.id,
  viewId: page.viewId,
  tabId: page.tabId,
  sequence: null,
  clientAt: null,
  ip: visit.ip,
  countryCode: visit.countryCode,
  regionName: visit.regionName,
  city: visit.city,
  timezone: visit.timezone,
  asnName: visit.asnName,
  userAgent: visit.userAgent,
  browser: visit.browser,
  system: visit.system,
  device: visit.device,
})
