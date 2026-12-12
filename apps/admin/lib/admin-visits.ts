import { adminTimePoints } from '@/lib/admin-format'
import type { AdminVisitsSummary } from '@repo/api/types/interfaces/admin-contract'
import { m } from '@repo/messages/paraglide/messages'
import type { StackRow, StackSeries } from '@repo/ui/types/types/analytics'

export const adminVisitSeries = (summary: AdminVisitsSummary | undefined): StackSeries[] => [
  { id: 'visits', label: m['admin.visits.seriesVisits'](), total: summary?.visits ?? 0, slot: 0 },
  {
    id: 'visitors',
    label: m['admin.visits.seriesVisitors'](),
    total: summary?.visitors ?? 0,
    slot: 1,
  },
]

export const adminVisitRows = (summary: AdminVisitsSummary | undefined): StackRow[] => {
  const days = summary?.days ?? []
  const points = adminTimePoints(days.map((entry) => ({ day: entry.day, value: entry.visits })))
  return points.map((point, index) => ({
    tick: point.tick,
    tooltipLabel: point.tooltipLabel,
    visits: point.count,
    visitors: days[index]?.visitors ?? 0,
  }))
}

export const adminShareIds = (ids: string[], chosen: string): string[] =>
  chosen && !ids.includes(chosen) ? [...ids, chosen] : ids
