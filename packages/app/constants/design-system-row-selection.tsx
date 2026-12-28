import type { DesignSystemSelectionThread } from '@/types/interfaces/design-system-row-selection'
import { Badge } from '@repo/ui/components/badge'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { BulkActionOption } from '@repo/ui/types/interfaces/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const DESIGN_SYSTEM_SELECTION_THREADS: DesignSystemSelectionThread[] = [
  { id: 't1', people: 'Ada Lovelace', subject: 'Refund for order 1042', unread: true },
  { id: 't2', people: 'Mary Jackson', subject: 'Do you ship to Norway?', unread: true },
  { id: 't3', people: 'Hedy Lamarr', subject: 'Wholesale prices', unread: false },
  { id: 't4', people: 'Alan Turing', subject: 'Change of address', unread: false },
  { id: 't5', people: 'Margaret Hamilton', subject: 'Invoice for November', unread: true },
]

export const DESIGN_SYSTEM_SELECTION_COLUMNS: DataColumn<DesignSystemSelectionThread>[] = [
  { id: 'people', header: 'People', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.people },
  {
    id: 'subject',
    header: 'Subject',
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.subject,
  },
  {
    id: 'state',
    header: 'State',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={row.unread ? 'info' : 'neutral'}>{row.unread ? 'Unread' : 'Read'}</Badge>
    ),
  },
]

export const DESIGN_SYSTEM_SELECTION_LABELS: Omit<BulkActionOption, 'onSelect'>[] = [
  { id: 'refund', label: 'Refund', swatch: '#ef4444' },
  { id: 'shipping', label: 'Shipping', swatch: '#3b82f6' },
  { id: 'question', label: 'Question', swatch: '#22c55e' },
]
