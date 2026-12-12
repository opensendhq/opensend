import type { DashboardReceivedFile } from '@/types/interfaces/dashboard'
import type { DashboardStatusLook } from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_INBOUND_FILE_STATES } from '@repo/api/constants/dashboard-inbound'
import type { DashboardInboundFileState } from '@repo/api/types/types/dashboard-inbound'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Hint } from '@repo/ui/components/hint'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const DASHBOARD_RECEIVED_FILE_LOOKS = (): Record<
  DashboardInboundFileState,
  DashboardStatusLook
> => ({
  [DASHBOARD_INBOUND_FILE_STATES.STORED]: {
    label: m['dashboard.receivedFiles.receivedFileLooks.stored.label'](),
    badge: 'success',
  },
  [DASHBOARD_INBOUND_FILE_STATES.PENDING]: {
    label: m['dashboard.receivedFiles.receivedFileLooks.pending.label'](),
    badge: 'info',
  },
  [DASHBOARD_INBOUND_FILE_STATES.TOO_LARGE]: {
    label: m['dashboard.receivedFiles.receivedFileLooks.tooLarge.label'](),
    badge: 'warning',
  },
  [DASHBOARD_INBOUND_FILE_STATES.NOT_KEPT]: {
    label: m['dashboard.receivedFiles.receivedFileLooks.notKept.label'](),
    badge: 'neutral',
  },
  [DASHBOARD_INBOUND_FILE_STATES.REMOVED]: {
    label: m['dashboard.receivedFiles.receivedFileLooks.removed.label'](),
    badge: 'neutral',
  },
})

export const DASHBOARD_RECEIVED_FILE_ACTIONS_WIDTH: string = 'w-[152px]'

export const DASHBOARD_RECEIVED_LINKS_MS: number = 2_700_000

export const DASHBOARD_RECEIVED_FILE_REMOVABLE: DashboardInboundFileState[] = [
  DASHBOARD_INBOUND_FILE_STATES.STORED,
  DASHBOARD_INBOUND_FILE_STATES.PENDING,
]

export const DASHBOARD_RECEIVED_FILE_COLUMNS = (): DataColumn<DashboardReceivedFile>[] => [
  { id: 'name', header: m['dashboard.receivedFiles.receivedFileColumns.name.header'](), kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.name },
  {
    id: 'type',
    header: m['dashboard.receivedFiles.receivedFileColumns.type.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.type,
  },
  { id: 'size', header: m['dashboard.receivedFiles.receivedFileColumns.size.header'](), kind: DATA_CELL_KINDS.TEXT, width: 'w-[92px]', cell: (row) => row.size },
  {
    id: 'state',
    header: m['dashboard.receivedFiles.receivedFileColumns.state.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => {
      const badge = (
        <Badge variant={DASHBOARD_RECEIVED_FILE_LOOKS()[row.state].badge}>
          {DASHBOARD_RECEIVED_FILE_LOOKS()[row.state].label}
        </Badge>
      )
      return row.reason ? (
        <Hint label={row.reason} tabIndex={0}>
          {badge}
        </Hint>
      ) : (
        badge
      )
    },
  },
]
