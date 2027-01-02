import { getLocale } from '@repo/messages/paraglide/runtime'
import type {
  DashboardBroadcast,
  DashboardCreateField,
  DashboardStatusLook,
} from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_FIELD_KINDS, DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import type {
  DashboardBroadcastPauseReason,
  DashboardBroadcastStatus,
} from '@repo/api/types/types/dashboard-sets'
import {
  DASHBOARD_BROADCAST_PAUSE_REASONS,
  DASHBOARD_BROADCAST_STATUSES,
} from '@repo/api/constants/dashboard-sets'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import { DASHBOARD_WAITING_LOOK } from '@/constants/dashboard-live'
import type { DataColumn } from '@repo/ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Hint } from '@repo/ui/components/hint'
import { Warning } from '@phosphor-icons/react'

export const DASHBOARD_BROADCAST_LOOKS = (): Record<
  DashboardBroadcastStatus,
  DashboardStatusLook
> => ({
  [DASHBOARD_BROADCAST_STATUSES.DRAFT]: {
    label: m['dashboard.lists.broadcastLooks.draft.label'](),
    badge: 'neutral',
  },
  [DASHBOARD_BROADCAST_STATUSES.SCHEDULED]: {
    label: m['dashboard.lists.broadcastLooks.scheduled.label'](),
    badge: 'info',
  },
  [DASHBOARD_BROADCAST_STATUSES.SENDING]: {
    label: m['dashboard.lists.broadcastLooks.sending.label'](),
    badge: 'info',
  },
  [DASHBOARD_BROADCAST_STATUSES.SENT]: {
    label: m['dashboard.lists.broadcastLooks.sent.label'](),
    badge: 'success',
  },
})

export const DASHBOARD_BROADCAST_WAITING_HINTS = (): Record<
  DashboardBroadcastPauseReason,
  string
> => ({
  [DASHBOARD_BROADCAST_PAUSE_REASONS.LIMIT]: m['dashboard.lists.broadcastWaitingHint'](),
  [DASHBOARD_BROADCAST_PAUSE_REASONS.SERVICE]: m['dashboard.lists.broadcastWaitingService'](),
  [DASHBOARD_BROADCAST_PAUSE_REASONS.SENDER]: m['dashboard.lists.broadcastWaitingSender'](),
})

export const broadcastWaitHint = (
  reason: DashboardBroadcastPauseReason,
  detail: string | undefined,
): string =>
  detail
    ? m['dashboard.lists.broadcastWaitingDetail']({ detail })
    : DASHBOARD_BROADCAST_WAITING_HINTS()[reason]

export const dashboardBroadcastLook = (
  status: DashboardBroadcastStatus,
  pausedReason: DashboardBroadcastPauseReason | null | undefined,
): DashboardStatusLook =>
  pausedReason ? DASHBOARD_WAITING_LOOK() : DASHBOARD_BROADCAST_LOOKS()[status]

export const DASHBOARD_BROADCAST_UNSCHEDULED = (): string =>
  m['dashboard.lists.broadcastUnscheduled']()

export const DASHBOARD_BROADCAST_COLUMNS = (): DataColumn<DashboardBroadcast>[] => [
  {
    id: 'name',
    header: m['dashboard.lists.broadcastColumns.name.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'status',
    header: m['dashboard.lists.broadcastColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Hint
        label={row.pausedReason ? broadcastWaitHint(row.pausedReason, row.pausedDetail) : undefined}
      >
        <Badge
          variant={dashboardBroadcastLook(row.status, row.pausedReason).badge}
          className={row.pausedReason ? 'relative z-[1] gap-1' : undefined}
          tabIndex={row.pausedReason ? 0 : undefined}
        >
          {row.pausedReason ? <Warning aria-hidden className="size-3" /> : null}
          {dashboardBroadcastLook(row.status, row.pausedReason).label}
        </Badge>
      </Hint>
    ),
  },
  {
    id: 'audience',
    header: m['dashboard.lists.broadcastColumns.audience.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.audience,
    cell: (row) => row.audience,
  },
  {
    id: 'recipients',
    header: m['dashboard.lists.broadcastColumns.recipients.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.recipients.toLocaleString(getLocale()),
  },
  {
    id: 'delivered',
    header: m['dashboard.lists.broadcastColumns.delivered.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => (row.delivered === null ? null : `${row.delivered}%`),
  },
  {
    id: 'when',
    header: m['dashboard.lists.broadcastColumns.when.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.when,
    cell: (row) => row.when,
  },
]

export const DASHBOARD_BROADCAST_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.broadcastStatusFilters.filterAll.label'](),
    description: '',
  },
  {
    value: DASHBOARD_BROADCAST_STATUSES.DRAFT,
    label: m['dashboard.lists.broadcastStatusFilters.draft.label'](),
    description: '',
  },
  {
    value: DASHBOARD_BROADCAST_STATUSES.SCHEDULED,
    label: m['dashboard.lists.broadcastStatusFilters.scheduled.label'](),
    description: '',
  },
  {
    value: DASHBOARD_BROADCAST_STATUSES.SENT,
    label: m['dashboard.lists.broadcastStatusFilters.sent.label'](),
    description: '',
  },
]

export const DASHBOARD_BROADCAST_AUDIENCE_ALL = (): DesignSystemOption => ({
  value: DASHBOARD_FILTER_ALL,
  label: m['dashboard.lists.broadcastAudienceAll.label'](),
  description: '',
})

export const DASHBOARD_BROADCAST_AUDIENCE_FIELD = (): DashboardCreateField => ({
  id: 'audience',
  label: m['dashboard.lists.broadcastAudienceField.label'](),
  kind: DASHBOARD_FIELD_KINDS.SELECT,
  required: true,
})
