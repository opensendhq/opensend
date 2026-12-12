import type { DashboardReceivedFile } from '@/types/interfaces/dashboard'
import type { DashboardStatusLook } from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_INBOUND_FILE_STATES } from '@repo/api/constants/dashboard-inbound'
import type { DashboardInboundFileState } from '@repo/api/types/types/dashboard-inbound'
import { Badge } from '@repo/ui/components/badge'
import { Hint } from '@repo/ui/components/hint'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const DASHBOARD_RECEIVED_FILE_LOOKS: Record<DashboardInboundFileState, DashboardStatusLook> =
  {
    [DASHBOARD_INBOUND_FILE_STATES.STORED]: { label: 'Stored', badge: 'success' },
    [DASHBOARD_INBOUND_FILE_STATES.PENDING]: { label: 'Copying', badge: 'info' },
    [DASHBOARD_INBOUND_FILE_STATES.TOO_LARGE]: { label: 'Too large', badge: 'warning' },
    [DASHBOARD_INBOUND_FILE_STATES.NOT_KEPT]: { label: 'Not kept', badge: 'neutral' },
    [DASHBOARD_INBOUND_FILE_STATES.REMOVED]: { label: 'Deleted', badge: 'neutral' },
  }

export const DASHBOARD_RECEIVED_FILE_ACTIONS_WIDTH: string = 'w-[152px]'

export const DASHBOARD_RECEIVED_LINKS_MS: number = 2_700_000

export const DASHBOARD_RECEIVED_FILE_REMOVABLE: DashboardInboundFileState[] = [
  DASHBOARD_INBOUND_FILE_STATES.STORED,
  DASHBOARD_INBOUND_FILE_STATES.PENDING,
]

export const DASHBOARD_RECEIVED_FILE_COLUMNS: DataColumn<DashboardReceivedFile>[] = [
  { id: 'name', header: 'File', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.name },
  {
    id: 'type',
    header: 'Type',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.type,
  },
  { id: 'size', header: 'Size', kind: DATA_CELL_KINDS.TEXT, width: 'w-[92px]', cell: (row) => row.size },
  {
    id: 'state',
    header: 'State',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => {
      const badge = (
        <Badge variant={DASHBOARD_RECEIVED_FILE_LOOKS[row.state].badge}>
          {DASHBOARD_RECEIVED_FILE_LOOKS[row.state].label}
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
