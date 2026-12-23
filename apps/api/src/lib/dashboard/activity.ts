import { DASHBOARD_DAY_MS, DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_ACTIVITY_BODY_MAX,
  DASHBOARD_ACTIVITY_BUTTON_MAX,
  DASHBOARD_ACTIVITY_CLOCK_SLACK_MS,
  DASHBOARD_ACTIVITY_DAY_CHARACTERS,
  DASHBOARD_ACTIVITY_DAY_KIND,
  DASHBOARD_ACTIVITY_EVENTS_MAX,
  DASHBOARD_ACTIVITY_FIELDS_MAX,
  DASHBOARD_ACTIVITY_ID_MAX,
  DASHBOARD_ACTIVITY_KEYS_MAX,
  DASHBOARD_ACTIVITY_KINDS,
  DASHBOARD_ACTIVITY_LABEL_MAX,
  DASHBOARD_ACTIVITY_LOG_EVENTS,
  DASHBOARD_ACTIVITY_LOG_SCOPE,
  DASHBOARD_ACTIVITY_MODIFIERS,
  DASHBOARD_ACTIVITY_NO_TARGET,
  DASHBOARD_ACTIVITY_PER_USER,
  DASHBOARD_ACTIVITY_POSITION_MAX,
  DASHBOARD_ACTIVITY_SENT_KINDS,
  DASHBOARD_ACTIVITY_TITLE_MAX,
  DASHBOARD_ACTIVITY_USER_KIND,
  DASHBOARD_ACTIVITY_WINDOW_MS,
  dashboardActivityPath,
  dashboardActivityQuery,
} from '#api/constants/dashboard-activity'
import { DASHBOARD_COLLECTIONS, DASHBOARD_ID_PREFIXES } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_VISIT_PATH_END,
  DASHBOARD_VISIT_PATH_REFUSAL,
  DASHBOARD_VISIT_SEARCH_MAX,
  DASHBOARD_VISIT_WEB_PROTOCOLS,
} from '#api/constants/dashboard-visits'
import { activityWhereOf } from '#api/lib/dashboard/activity-record'
import { countedWithin } from '#api/lib/dashboard/auth-throttle'
import { membershipsOf } from '#api/lib/dashboard/membership'
import { textIsSpent, textLeftNow } from '#api/lib/dashboard/text-room'
import { visitPathOf, visitSurfaceOf } from '#api/lib/dashboard/visits'
import { createLog } from '#api/lib/log'
import type { DashboardAuth, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardActivityEventInput,
  DashboardActivityIds,
  DashboardActivityInput,
  DashboardActivityRow,
  DashboardActivityTarget,
  DashboardActivityTargetInput,
  DashboardActivityWhere,
} from '#api/types/interfaces/dashboard-activity'
import { z } from 'zod'

const log = createLog(DASHBOARD_ACTIVITY_LOG_SCOPE)

const shortText = z.string().max(DASHBOARD_ACTIVITY_ID_MAX).optional()

const longText = z.string().max(DASHBOARD_VISIT_SEARCH_MAX).optional()

const position = z
  .number()
  .int()
  .min(-DASHBOARD_ACTIVITY_POSITION_MAX)
  .max(DASHBOARD_ACTIVITY_POSITION_MAX)
  .optional()

const targetInput = z.object({
  tag: shortText,
  role: shortText,
  label: longText,
  href: longText,
  name: shortText,
  elementId: shortText,
  type: shortText,
  checked: z.boolean().optional(),
  fields: z.array(z.string().max(DASHBOARD_ACTIVITY_ID_MAX)).max(DASHBOARD_ACTIVITY_FIELDS_MAX).optional(),
  x: position,
  y: position,
  button: z.number().int().min(0).max(DASHBOARD_ACTIVITY_BUTTON_MAX).optional(),
  keys: z
    .array(z.string().refine((key) => DASHBOARD_ACTIVITY_MODIFIERS.includes(key)))
    .max(DASHBOARD_ACTIVITY_KEYS_MAX)
    .optional(),
})

const eventInput = z.object({
  kind: z
    .nativeEnum({ ...DASHBOARD_ACTIVITY_KINDS })
    .refine((kind) => DASHBOARD_ACTIVITY_SENT_KINDS.includes(kind)),
  at: z.number().finite(),
  sequence: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER).optional(),
  path: z
    .string()
    .max(DASHBOARD_VISIT_SEARCH_MAX)
    .refine((value) => visitPathOf(value) !== null, { message: DASHBOARD_VISIT_PATH_REFUSAL }),
  query: longText,
  from: longText,
  title: longText,
  viewId: shortText,
  tabId: shortText,
  target: targetInput.optional(),
})

export const activityInput = z.object({
  events: z.array(eventInput).min(1).max(DASHBOARD_ACTIVITY_EVENTS_MAX),
  workspaceId: shortText,
})

export const activityBodyOf = (text: string): unknown => {
  if (text.length > DASHBOARD_ACTIVITY_BODY_MAX) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

const clipped = (value: string | undefined, max: number): string | null =>
  value?.trim().replace(/\s+/g, ' ').slice(0, max) || null

const hrefOf = (given: string | undefined): string | null => {
  const text = (given ?? '').trim()
  if (!text) return null
  if (text.startsWith('/')) {
    const at = text.search(DASHBOARD_VISIT_PATH_END)
    const path = visitPathOf(text)
    const query = at === -1 || text[at] !== '?' ? null : dashboardActivityQuery(text.slice(at + 1).split('#')[0])
    return path ? `${dashboardActivityPath(path)}${query ? `?${query}` : ''}` : null
  }
  try {
    const address = new URL(text)
    if (!DASHBOARD_VISIT_WEB_PROTOCOLS.includes(address.protocol)) return address.protocol
    const query = dashboardActivityQuery(address.search)
    return `${address.origin}${dashboardActivityPath(address.pathname)}${query ? `?${query}` : ''}`.slice(0, DASHBOARD_VISIT_SEARCH_MAX)
  } catch {
    return null
  }
}

const targetOf = (given: DashboardActivityTargetInput | undefined): DashboardActivityTarget | null =>
  given
    ? {
        ...DASHBOARD_ACTIVITY_NO_TARGET,
        tag: clipped(given.tag, DASHBOARD_ACTIVITY_ID_MAX),
        role: clipped(given.role, DASHBOARD_ACTIVITY_ID_MAX),
        label: clipped(given.label, DASHBOARD_ACTIVITY_LABEL_MAX),
        href: hrefOf(given.href),
        name: clipped(given.name, DASHBOARD_ACTIVITY_ID_MAX),
        elementId: clipped(given.elementId, DASHBOARD_ACTIVITY_ID_MAX),
        type: clipped(given.type, DASHBOARD_ACTIVITY_ID_MAX),
        checked: typeof given.checked === 'boolean' ? given.checked : null,
        fields: given.fields?.length ? given.fields.map((field) => field.slice(0, DASHBOARD_ACTIVITY_ID_MAX)) : null,
      }
    : null

const nameOf = (event: DashboardActivityEventInput, path: string, target: DashboardActivityTarget | null): string =>
  event.kind === DASHBOARD_ACTIVITY_KINDS.QUERY
    ? path
    : (target?.label ?? target?.name ?? target?.elementId ?? target?.href ?? target?.tag ?? event.kind)

const detailsOf = (event: DashboardActivityEventInput): Record<string, unknown> | null => {
  const details: Record<string, unknown> = {}
  if (event.kind === DASHBOARD_ACTIVITY_KINDS.QUERY) details.from = dashboardActivityQuery(event.from)
  const given = event.target
  if (typeof given?.x === 'number') details.x = given.x
  if (typeof given?.y === 'number') details.y = given.y
  if (typeof given?.button === 'number') details.button = given.button
  if (given?.keys?.length) details.keys = given.keys
  return Object.keys(details).length ? details : null
}

const activeWorkspaceOf = async (
  store: DashboardStore,
  userId: string,
  wanted: string | undefined,
): Promise<string | null> => {
  const memberships = await membershipsOf(store, userId)
  return (memberships.find((member) => member.workspaceId === wanted) ?? memberships[0])?.workspaceId ?? null
}

export const activityRowOf = (
  event: DashboardActivityEventInput,
  ids: DashboardActivityIds,
  where: DashboardActivityWhere,
): DashboardActivityRow | null => {
  const path = visitPathOf(event.path)
  if (!path) return null
  const target = targetOf(event.target)
  const at = Math.min(ids.now, Math.max(ids.now - DASHBOARD_ACTIVITY_CLOCK_SLACK_MS, Math.round(event.at)))
  return {
    id: ids.id,
    workspaceId: DASHBOARD_GLOBAL_SCOPE,
    createdAt: at,
    updatedAt: ids.now,
    userId: ids.userId,
    kind: event.kind,
    name: nameOf(event, path, target).slice(0, DASHBOARD_ACTIVITY_LABEL_MAX),
    activeWorkspaceId: ids.workspaceId,
    path,
    query: dashboardActivityQuery(event.query),
    title: clipped(event.title, DASHBOARD_ACTIVITY_TITLE_MAX),
    surface: visitSurfaceOf(path, true),
    via: null,
    target,
    subjectId: null,
    outcome: null,
    details: detailsOf(event),
    visitId: null,
    viewId: clipped(event.viewId, DASHBOARD_ACTIVITY_ID_MAX),
    tabId: clipped(event.tabId, DASHBOARD_ACTIVITY_ID_MAX),
    sequence: typeof event.sequence === 'number' ? event.sequence : null,
    clientAt: Math.round(event.at),
    ...where,
  }
}

export const recordActivity = async (
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth | null,
  request: Request,
  input: DashboardActivityInput,
): Promise<number> => {
  if (ports.selfHosted || !auth) return 0
  try {
    const user = await auth.userOf(request)
    if (!user) return 0
    const counted = await countedWithin(
      store,
      ports,
      DASHBOARD_ACTIVITY_USER_KIND,
      user.id,
      DASHBOARD_ACTIVITY_WINDOW_MS,
    )
    if (counted > DASHBOARD_ACTIVITY_PER_USER) return 0
    const workspaceId = await activeWorkspaceOf(store, user.id, input.workspaceId)
    const where = activityWhereOf(request)
    const now = ports.now()
    if (workspaceId && textIsSpent(store, workspaceId, await textLeftNow(store, now, workspaceId))) {
      return 0
    }
    const rows = input.events.flatMap((event) => {
      const row = activityRowOf(
        event,
        { id: ports.id(DASHBOARD_ID_PREFIXES.ACTIVITY), userId: user.id, workspaceId, now },
        where,
      )
      return row ? [row] : []
    })
    if (!rows.length) return 0
    const today = await countedWithin(
      store,
      ports,
      DASHBOARD_ACTIVITY_DAY_KIND,
      user.id,
      DASHBOARD_DAY_MS,
      JSON.stringify(rows).length,
    )
    if (today > DASHBOARD_ACTIVITY_DAY_CHARACTERS) return 0
    return (await store.insertMany(DASHBOARD_COLLECTIONS.ACTIVITY, rows)).length
  } catch (error) {
    log.warn(DASHBOARD_ACTIVITY_LOG_EVENTS.UNRECORDED, {
      error: error instanceof Error ? error.message : String(error),
    })
    return 0
  }
}
