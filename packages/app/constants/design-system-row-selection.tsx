import type { DesignSystemSelectionContact } from '@/types/interfaces/design-system-row-selection'
import { Badge } from '@repo/ui/components/badge'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const DESIGN_SYSTEM_SELECTION_CONTACTS: DesignSystemSelectionContact[] = [
  { id: 'c1', email: 'ada@example.com', name: 'Ada Lovelace', audience: 'Newsletter', subscribed: true },
  { id: 'c2', email: 'grace@example.com', name: 'Grace Hopper', audience: 'Newsletter', subscribed: true },
  { id: 'c3', email: 'linus@example.org', name: 'Linus Torvalds', audience: 'Product updates', subscribed: true },
  { id: 'c4', email: 'margaret@example.net', name: 'Margaret Hamilton', audience: 'Newsletter', subscribed: false },
  { id: 'c5', email: 'alan@example.com', name: 'Alan Turing', audience: 'Product updates', subscribed: true },
  { id: 'c6', email: 'katherine@example.org', name: 'Katherine Johnson', audience: 'Beta testers', subscribed: true },
]

export const DESIGN_SYSTEM_SELECTION_COLUMNS: DataColumn<DesignSystemSelectionContact>[] = [
  { id: 'email', header: 'Contact', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.email },
  { id: 'name', header: 'Name', hideBelow: DATA_HIDE_BELOWS.MD, cell: (row) => row.name },
  { id: 'audience', header: 'Audience', hideBelow: DATA_HIDE_BELOWS.MD, cell: (row) => row.audience },
  {
    id: 'state',
    header: 'State',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={row.subscribed ? 'success' : 'neutral'}>
        {row.subscribed ? 'Subscribed' : 'Unsubscribed'}
      </Badge>
    ),
  },
]
