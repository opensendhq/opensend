import { DATA_CELL_KINDS } from '@repo/ui/constants/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'
import type { ReactNode } from 'react'

export const DASHBOARD_ACTIONS_WIDTH: string = 'w-[52px]'

export const dashboardActionsColumn = <Row,>(cell: (row: Row) => ReactNode): DataColumn<Row> => ({
  id: 'actions',
  header: '',
  headerLabel: 'Actions',
  kind: DATA_CELL_KINDS.ACTIONS,
  width: DASHBOARD_ACTIONS_WIDTH,
  cell,
})
