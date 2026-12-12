import {
  STATUS_PAGE_IMPACTS,
  STATUS_PAGE_INCIDENT_WORD,
  STATUS_PAGE_LINK_PROTOCOL,
  STATUS_PAGE_MAINTENANCE_WORD,
  STATUS_PAGE_OUTAGES,
  STATUS_PAGE_SCHEDULED_WORD,
  STATUS_PAGE_TIMEOUT_MS,
} from '@/constants/status-page'
import type {
  StatusPageEntry,
  StatusPageRow,
  StatusPageSummary,
} from '@/types/interfaces/status-page'
import type { StatusPageImpact } from '@/types/types/status-page'
import { valuesOf } from '@repo/api/constants/sets'
import { INCIDENT_IO_PATHS } from '@repo/api/constants/vendor-paths'
import { TRAILING_SLASHES } from '@repo/ui/constants/lib'
import { STATUS_KINDS, STATUS_STATES } from '@repo/ui/constants/status'
import { STATUS_PAGE_URL } from '@repo/ui/constants/urls'

const impacts: StatusPageImpact[] = valuesOf(STATUS_PAGE_IMPACTS)

const textOf = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

const linkOf = (value: unknown): string => {
  const text = textOf(value)
  try {
    return new URL(text).protocol === STATUS_PAGE_LINK_PROTOCOL ? text : ''
  } catch {
    return ''
  }
}

const impactOf = (value: unknown): StatusPageImpact | null =>
  impacts.find((impact) => impact === value) ?? null

const entryOf = (value: unknown): StatusPageEntry[] => {
  if (!value || typeof value !== 'object') return []
  const item = value as Record<string, unknown>
  const name = textOf(item.name)
  const url = linkOf(item.url)
  if (!name || !url) return []
  return [
    {
      id: textOf(item.id) || url,
      name,
      url,
      impact: impactOf(item.current_worst_impact),
      startsAt: textOf(item.starts_at) || null,
    },
  ]
}

const entriesOf = (value: unknown): StatusPageEntry[] =>
  Array.isArray(value) ? value.flatMap(entryOf) : []

export const statusPageSummaryUrl = (base: string = STATUS_PAGE_URL): string =>
  base ? `${base.replace(TRAILING_SLASHES, '')}${INCIDENT_IO_PATHS.SUMMARY}` : ''

export const statusPageSummary = async (
  base: string = STATUS_PAGE_URL,
): Promise<StatusPageSummary | null> => {
  const url = statusPageSummaryUrl(base)
  if (!url) return null
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(STATUS_PAGE_TIMEOUT_MS) })
    if (!response.ok) return null
    const body: unknown = await response.json()
    if (!body || typeof body !== 'object') return null
    const raw = body as Record<string, unknown>
    return {
      incidents: entriesOf(raw.ongoing_incidents),
      maintenances: entriesOf(raw.in_progress_maintenances),
      scheduled: entriesOf(raw.scheduled_maintenances),
    }
  } catch {
    return null
  }
}

export const statusPageOutage = (summary: StatusPageSummary | null): StatusPageEntry | null =>
  summary?.incidents.find((entry) => entry.impact !== null && STATUS_PAGE_OUTAGES.includes(entry.impact)) ??
  null

export const statusPageDegraded = (summary: StatusPageSummary | null): StatusPageEntry | null =>
  summary?.incidents.find((entry) => entry.impact === STATUS_PAGE_IMPACTS.DEGRADED_PERFORMANCE) ??
  null

const incidentState = (entry: StatusPageEntry) => {
  if (entry.impact !== null && STATUS_PAGE_OUTAGES.includes(entry.impact)) {
    return STATUS_STATES[STATUS_KINDS.OUTAGE]
  }
  if (entry.impact === STATUS_PAGE_IMPACTS.DEGRADED_PERFORMANCE) {
    return STATUS_STATES[STATUS_KINDS.DEGRADED]
  }
  if (entry.impact === STATUS_PAGE_IMPACTS.OPERATIONAL) return STATUS_STATES[STATUS_KINDS.OPERATIONAL]
  return STATUS_STATES[STATUS_KINDS.UNKNOWN]
}

export const statusPageRows = (summary: StatusPageSummary | null): StatusPageRow[] =>
  summary
    ? [
        ...summary.incidents.map((entry) => ({
          entry,
          word: STATUS_PAGE_INCIDENT_WORD,
          state: incidentState(entry),
        })),
        ...summary.maintenances.map((entry) => ({
          entry,
          word: STATUS_PAGE_MAINTENANCE_WORD,
          state: STATUS_STATES[STATUS_KINDS.MAINTENANCE],
        })),
        ...summary.scheduled.map((entry) => ({
          entry,
          word: STATUS_PAGE_SCHEDULED_WORD,
          state: STATUS_STATES[STATUS_KINDS.SCHEDULED],
        })),
      ]
    : []
