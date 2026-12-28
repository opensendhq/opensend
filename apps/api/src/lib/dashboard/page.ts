import {
  DASHBOARD_CURSOR_ONE_MESSAGE,
  DASHBOARD_DAY_KEY_LENGTH,
  DASHBOARD_DAY_MS,
  DASHBOARD_RANGE_DAYS_MAX,
  DASHBOARD_RANGE_TOO_LONG,
} from '#api/constants/dashboard'
import { DASHBOARD_OBJECTS, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { TIME_RANGES } from '#api/constants/ranges'
import { invalidBecause, refused } from '#api/lib/dashboard/errors'
import { dashboardSearchText } from '#api/lib/dashboard/row-text'
import { customSpanDays, timeWindowOf } from '#api/lib/range-values'
import type {
  DashboardContext,
  DashboardListInput,
  DashboardListView,
  DashboardQuery,
  DashboardRemoved,
  DashboardRowsWanted,
  DashboardStore,
  DashboardWindowInput,
} from '#api/types/interfaces/dashboard'
import type { TimeWindowValue } from '#api/types/interfaces/ranges'
import type { DashboardRows } from '#api/types/types/dashboard'
import type { DashboardCollection, DashboardObjectName } from '#api/types/types/dashboard-sets'

export const isoOf = (at: number): string => new Date(at).toISOString()

export const isoOrNull = (at: number | null): string | null => (at === null ? null : isoOf(at))

const definedOnly = (filters: Record<string, string | undefined>): Record<string, string> =>
  Object.fromEntries(
    Object.entries(filters).filter((entry): entry is [string, string] => Boolean(entry[1])),
  )

const givenDayOf = (value: string | undefined): number =>
  Math.floor(Date.parse(value ?? '') / DASHBOARD_DAY_MS) * DASHBOARD_DAY_MS

const customDaysOf = ({ from, to }: DashboardWindowInput): [number, number] => {
  const first = givenDayOf(from)
  const last = givenDayOf(to)
  if (!(first <= last)) throw refused(DASHBOARD_REFUSALS.RANGE_INVALID)
  return [first, last]
}

export const dayKeyOf = (at: number): string => isoOf(at).slice(0, DASHBOARD_DAY_KEY_LENGTH)

export const windowOf = (input: DashboardWindowInput, now: Date): TimeWindowValue | null => {
  if (!input.range || input.range === TIME_RANGES.ALL) return null
  if (input.range !== TIME_RANGES.CUSTOM) {
    return timeWindowOf({ range: input.range, offsetMinutes: 0 }, now)
  }
  const [first, last] = customDaysOf(input)
  const [from, to] = [dayKeyOf(first), dayKeyOf(last)]
  const fits = customSpanDays(from, to) <= DASHBOARD_RANGE_DAYS_MAX
  if (!fits) throw invalidBecause(DASHBOARD_RANGE_TOO_LONG)
  return timeWindowOf({ range: input.range, from, to, offsetMinutes: 0 }, now)
}

const spanOf = (
  input: DashboardWindowInput,
  now: number,
): Pick<DashboardQuery, 'since' | 'until'> => {
  if (input.range !== TIME_RANGES.CUSTOM) {
    const window = windowOf(input, new Date(now))
    return { since: window?.from.getTime(), until: window?.to.getTime() }
  }
  const [first, last] = customDaysOf(input)
  return { since: first, until: Math.max(first, Math.min(last + DASHBOARD_DAY_MS, now)) }
}

export const rowPageOf = async <Name extends DashboardCollection>(
  store: DashboardStore,
  collection: Name,
  match: DashboardRowsWanted,
  { limit, offset, oldestFirst, after, before }: DashboardListInput,
): Promise<DashboardListView<DashboardRows[Name]>> => {
  if (after !== undefined && before !== undefined) {
    throw invalidBecause(DASHBOARD_CURSOR_ONE_MESSAGE)
  }
  const cursor = after !== undefined || before !== undefined
  const page = await store.list(collection, {
    ...match,
    limit: cursor ? limit + 1 : limit,
    offset,
    oldestFirst,
    after,
    before,
  })
  const more = cursor && page.rows.length > limit
  const kept = more && after === undefined ? page.rows.slice(1) : page.rows
  return {
    object: DASHBOARD_OBJECTS.LIST,
    data: kept.slice(0, limit),
    total: page.total,
    hasMore: cursor ? more : offset + page.rows.length < page.total,
  }
}

export const pageOf = async <Name extends DashboardCollection, View>(
  { store, ports, actor }: DashboardContext,
  collection: Name,
  input: DashboardListInput,
  filters: Record<string, string | undefined>,
  view: (row: DashboardRows[Name]) => View,
  without?: readonly string[],
): Promise<DashboardListView<View>> => {
  const page = await rowPageOf(
    store,
    collection,
    {
      workspaceId: actor.workspaceId,
      filters: definedOnly(filters),
      search: input.q,
      ...spanOf(input, ports.now()),
      without,
    },
    input,
  )
  return { ...page, data: page.data.map(view) }
}

export const heldPageOf = <Name extends DashboardCollection, View>(
  context: DashboardContext,
  collection: Name,
  held: DashboardRows[Name][],
  input: DashboardListInput,
  view: (row: DashboardRows[Name]) => View,
): DashboardListView<View> => {
  if (input.after !== undefined && input.before !== undefined) {
    throw invalidBecause(DASHBOARD_CURSOR_ONE_MESSAGE)
  }
  const { since = -Infinity, until = Infinity } = spanOf(input, context.ports.now())
  const search = input.q?.trim().toLowerCase()
  const found = held.filter(
    (row) =>
      row.createdAt >= since &&
      row.createdAt <= until &&
      (!search || dashboardSearchText(collection, row).includes(search)),
  )
  const edgeId = input.after ?? input.before
  if (edgeId === undefined) {
    const shown = found.slice(input.offset, input.offset + input.limit)
    return {
      object: DASHBOARD_OBJECTS.LIST,
      data: shown.map(view),
      total: found.length,
      hasMore: input.offset + shown.length < found.length,
    }
  }
  const edge = found.findIndex((row) => row.id === edgeId)
  const backwards = input.after === undefined
  const side = backwards ? found.slice(0, Math.max(0, edge)) : found.slice(edge + 1)
  const beyond = edge < 0 ? [] : side
  const end = backwards ? Math.max(0, beyond.length - input.offset) : beyond.length
  const start = backwards ? Math.max(0, end - input.limit) : input.offset
  const shown = beyond.slice(start, backwards ? end : start + input.limit)
  return {
    object: DASHBOARD_OBJECTS.LIST,
    data: shown.map(view),
    total: found.length,
    hasMore: backwards ? start > 0 : start + shown.length < beyond.length,
  }
}

export const countOf = async (
  context: DashboardContext,
  collection: DashboardCollection,
): Promise<number> => {
  const { workspaceId } = context.actor
  return (await context.store.list(collection, { workspaceId, limit: 0, offset: 0 })).total
}

export const everyRow = <Name extends DashboardCollection>(
  context: DashboardContext,
  collection: Name,
): Promise<DashboardRows[Name][]> =>
  context.store.rows(collection, {
    workspaceId: context.actor.workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })

export const removedOf = (object: DashboardObjectName, id: string): DashboardRemoved => ({
  object,
  id,
  deleted: true,
})
