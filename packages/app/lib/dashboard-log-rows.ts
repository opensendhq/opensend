import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import { dashboardAgo, dashboardMoment } from '@/lib/dashboard-format'
import { DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_LEADING_SLASH } from '@/constants/dashboard-live'
import type { DashboardApiLog } from '@/types/types/dashboard-api'
import type { DashboardLog } from '@/types/interfaces/dashboard'
import { m } from '@repo/messages/paraglide/messages'

export const logRowOf = (log: DashboardApiLog): DashboardLog => ({
  id: log.id,
  method: log.method,
  path: log.path.replace(DASHBOARD_LEADING_SLASH, ''),
  status: log.status,
  duration: m['dashboard.rows.ms']({ durationMs: Math.round(log.durationMs) }),
  time: dashboardAgo(log.createdAt),
  reason: log.error?.code,
  tool: log.tool ?? undefined,
  test: log.mode === DASHBOARD_MODES.TEST,
})

export const logDetailsOf = (log: DashboardApiLog, keyName: string | null): PropertyListItem[] => [
  {
    id: 'endpoint',
    label: m['dashboard.rows.endpoint'](),
    value: `${log.method} ${log.path}`,
    mono: true,
  },
  { id: 'status', label: m['dashboard.rows.status'](), value: String(log.status) },
  {
    id: 'duration',
    label: m['dashboard.rows.duration'](),
    value: m['dashboard.rows.ms2']({ durationMs: Math.round(log.durationMs) }),
  },
  { id: 'time', label: m['dashboard.rows.time'](), value: dashboardMoment(log.createdAt) },
  log.keyId
    ? {
        id: 'key',
        label: m['dashboard.rows.apiKey'](),
        value: keyName ?? log.keyId,
        copy: log.keyId,
        mono: !keyName,
      }
    : { id: 'key', label: m['dashboard.rows.apiKey2'](), value: m['dashboard.rows.none']() },
  {
    id: 'agent',
    label: m['dashboard.rows.client'](),
    value: log.userAgent || m['dashboard.rows.notSent2'](),
  },
  { id: 'id', label: m['dashboard.rows.logId'](), value: log.id, copy: log.id, field: true },
  ...(log.tool
    ? [
        {
          id: 'tool',
          label: m['dashboard.rows.tool'](),
          value: log.tool,
          copy: log.tool,
          mono: true,
        },
      ]
    : []),
  ...(log.requestId
    ? [
        {
          id: 'request',
          label: m['dashboard.rows.requestId'](),
          value: log.requestId,
          copy: log.requestId,
          field: true,
        },
      ]
    : []),
  ...(log.resource
    ? [
        {
          id: 'resource',
          label: m['dashboard.rows.touched'](),
          value: `${log.resource.object} ${log.resource.id}`,
          copy: log.resource.id,
          mono: true,
        },
      ]
    : []),
]

export const logReasonOf = (error: NonNullable<DashboardApiLog['error']>): PropertyListItem[] => [
  {
    id: 'code',
    label: m['dashboard.rows.code'](),
    value: error.code,
    copy: error.code,
    mono: true,
  },
  { id: 'type', label: m['dashboard.rows.kind'](), value: error.type, mono: true },
]
