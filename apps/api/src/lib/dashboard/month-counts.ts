import { dashboardUsageField } from '#api/constants/dashboard'
import {
  DASHBOARD_COUNT_MONTH,
  DASHBOARD_COUNT_MONTHS,
  DASHBOARD_COUNTS_FIELD,
  DASHBOARD_NO_EXTRAS,
  DASHBOARD_STRETCH,
  DASHBOARD_STRETCH_BEFORE,
  DASHBOARD_STRETCH_JOIN,
  DASHBOARD_STRETCH_SHAPE,
} from '#api/constants/dashboard-month-counts'
import {
  DASHBOARD_MONTHS_PER_YEAR,
  DASHBOARD_SENDING_LIMITS,
  dashboardPlanOffer,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_SQL_PATH_SEPARATOR } from '#api/constants/dashboard-sql'
import { extraPast, planRateOf } from '#api/lib/dashboard/extra-emails'
import type {
  DashboardCountPlace,
  DashboardExtras,
  DashboardStretch,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardLimitId } from '#api/types/types/dashboard'

const monthNumberOf = (at: number): number => {
  const date = new Date(at)
  return date.getUTCFullYear() * DASHBOARD_MONTHS_PER_YEAR + date.getUTCMonth()
}

const monthOf = (at: number): string =>
  `${DASHBOARD_COUNT_MONTH}${monthNumberOf(at) % DASHBOARD_COUNT_MONTHS}`

const monthsBetween = (from: number, to: number): number => monthNumberOf(to) - monthNumberOf(from)

const lastMomentOf = ({ plan }: DashboardWorkspaceRow): number => plan.renewsAt - 1

export const isOfThisMonth = (row: DashboardWorkspaceRow, at: number): boolean =>
  monthsBetween(at, lastMomentOf(row)) <= 0

const pathOf = (...parts: string[]): string =>
  [DASHBOARD_COUNTS_FIELD, ...parts].join(DASHBOARD_SQL_PATH_SEPARATOR)

const stretchOf = (id: string, count: number): DashboardStretch => {
  const [place = 0, limit = 0, rate = 0] = (DASHBOARD_STRETCH_SHAPE.exec(id) ?? [])
    .slice(1)
    .map(Number)
  return { id, place, limit, rate, count }
}

const stretchesOf = (
  { counts }: DashboardWorkspaceRow,
  { at, limitId }: DashboardCountPlace,
): DashboardStretch[] =>
  Object.entries(counts?.[monthOf(at)]?.[limitId] ?? {})
    .map(([id, count]) => stretchOf(id, count))
    .toSorted((one, other) => one.place - other.place || one.limit - other.limit)

const countedElsewhere = (
  { usage }: DashboardWorkspaceRow,
  limitId: DashboardLimitId,
  stretches: DashboardStretch[],
): number => stretches.reduce((left, { count }) => left - count, usage[limitId] ?? 0)

export const placeNow = (
  row: DashboardWorkspaceRow,
  limitId: DashboardLimitId,
): DashboardCountPlace => {
  const place = { at: lastMomentOf(row), limitId }
  const limit = dashboardPlanOffer(row.plan.id)?.limits[limitId]
  if (limit === undefined) return place
  const rate = planRateOf(row) ?? 0
  const last = stretchesOf(row, place).at(-1)
  if (last?.limit === limit && last.rate === rate) return { ...place, stretch: last.id }
  const parts = [last ? last.place + 1 : 0, limit, rate].map(Math.round)
  return { ...place, stretch: `${DASHBOARD_STRETCH}${parts.join(DASHBOARD_STRETCH_JOIN)}` }
}

export const countChange = (
  row: DashboardWorkspaceRow,
  { at, limitId, stretch }: DashboardCountPlace,
  count: number,
): Record<string, number> => {
  const isKept = monthsBetween(at, lastMomentOf(row)) < DASHBOARD_COUNT_MONTHS
  return {
    ...(isOfThisMonth(row, at) ? { [dashboardUsageField(limitId)]: count } : {}),
    ...(stretch && isKept ? { [pathOf(monthOf(at), limitId, stretch)]: count } : {}),
  }
}

export const monthTurned = (row: DashboardWorkspaceRow, now: number): Record<string, unknown> => {
  const at = lastMomentOf(row)
  const isKept = monthsBetween(at, now) < DASHBOARD_COUNT_MONTHS
  const before = DASHBOARD_SENDING_LIMITS.flatMap((limitId) => {
    const stretches = stretchesOf(row, { at, limitId })
    const count = countedElsewhere(row, limitId, stretches)
    if (!isKept || stretches.length === 0 || count === 0) return []
    return [[pathOf(monthOf(at), limitId, DASHBOARD_STRETCH_BEFORE), count]]
  })
  return { ...Object.fromEntries(before), [pathOf(monthOf(now))]: {} }
}

export const extrasPlus = (one: DashboardExtras, other: DashboardExtras): DashboardExtras => ({
  emails: one.emails + other.emails,
  cost: one.cost + other.cost,
})

const extrasLess = (one: DashboardExtras, { emails, cost }: DashboardExtras): DashboardExtras =>
  extrasPlus(one, { emails: -emails, cost: -cost })

const extrasIn = (stretches: DashboardStretch[], before: number): DashboardExtras => {
  let used = before
  return stretches.reduce((sum, { limit, rate, count }) => {
    const from = used
    used += count
    const emails = rate > 0 ? extraPast(limit, used) - extraPast(limit, from) : 0
    return extrasPlus(sum, { emails, cost: emails * rate })
  }, DASHBOARD_NO_EXTRAS)
}

export const extrasOfMonth = (row: DashboardWorkspaceRow): DashboardExtras =>
  DASHBOARD_SENDING_LIMITS.reduce((sum, limitId) => {
    const stretches = stretchesOf(row, { at: lastMomentOf(row), limitId })
    return extrasPlus(sum, extrasIn(stretches, countedElsewhere(row, limitId, stretches)))
  }, DASHBOARD_NO_EXTRAS)

export const extrasMoved = (
  row: DashboardWorkspaceRow,
  place: DashboardCountPlace,
  count: number,
): DashboardExtras => {
  const { at, limitId, stretch } = place
  const now = stretchesOf(row, place)
  const before = now.map((one) => (one.id === stretch ? { ...one, count: one.count - count } : one))
  if (!isOfThisMonth(row, at)) return extrasLess(extrasIn(now, 0), extrasIn(before, 0))
  const elsewhere = countedElsewhere(row, limitId, now)
  const earlier = stretch === undefined ? elsewhere - count : elsewhere
  return extrasLess(extrasIn(now, elsewhere), extrasIn(before, earlier))
}
