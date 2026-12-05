import type {
  DesignSystemRowMenusChoice,
  DesignSystemRowMenusKey,
  DesignSystemRowMenusTemplate,
} from '@/types/interfaces/design-system-row-menus'
import { HandWaving, Key, Receipt } from '@phosphor-icons/react'
import { Badge } from '@repo/ui/components/badge'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const DESIGN_SYSTEM_ROW_MENUS_KEYS: DesignSystemRowMenusKey[] = [
  {
    id: 'key_01j9x2m4q8',
    name: 'Production server',
    token: 'key_live_8f2c',
    created: '12 November',
    paused: false,
  },
  {
    id: 'key_01j9x2n7r3',
    name: 'Staging',
    token: 'key_test_41d0',
    created: '3 November',
    paused: false,
  },
  {
    id: 'key_01j9x2p1t6',
    name: 'Billing worker',
    token: 'key_live_9b7e',
    created: '28 October',
    paused: true,
  },
]

export const DESIGN_SYSTEM_ROW_MENUS_KEY_COLUMNS: DataColumn<DesignSystemRowMenusKey>[] = [
  { id: 'name', header: 'Name', kind: DATA_CELL_KINDS.PRIMARY, cell: (key) => key.name },
  {
    id: 'status',
    header: 'Status',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (key) =>
      key.paused ? <Badge variant="neutral">Paused</Badge> : <Badge variant="success">Active</Badge>,
  },
  {
    id: 'token',
    header: 'Key',
    kind: DATA_CELL_KINDS.MONO,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (key) => key.token,
  },
  {
    id: 'created',
    header: 'Created',
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (key) => key.created,
  },
]

export const DESIGN_SYSTEM_ROW_MENUS_ACTIONS_WIDTH: string = 'w-[52px]'

export const DESIGN_SYSTEM_ROW_MENUS_TEMPLATES: DesignSystemRowMenusTemplate[] = [
  { id: 'tpl_welcome', name: 'Welcome email', detail: 'Sent 1,284 times', icon: HandWaving },
  { id: 'tpl_receipt', name: 'Monthly receipt', detail: 'Sent 412 times', icon: Receipt },
  { id: 'tpl_reset', name: 'Password reset', detail: 'Sent 96 times', icon: Key },
]

export const DESIGN_SYSTEM_ROW_MENUS_SORTS: DesignSystemRowMenusChoice[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Name' },
]

export const DESIGN_SYSTEM_ROW_MENUS_DEFAULT_SORT: string = 'newest'

export const DESIGN_SYSTEM_ROW_MENUS_STATUSES: DesignSystemRowMenusChoice[] = [
  { value: 'delivered', label: 'Delivered' },
  { value: 'opened', label: 'Opened' },
  { value: 'delayed', label: 'Delayed' },
  { value: 'bounced', label: 'Bounced' },
]

export const DESIGN_SYSTEM_ROW_MENUS_DEFAULT_STATUSES: string[] = ['delivered', 'opened']

export const DESIGN_SYSTEM_ROW_MENUS_ADDRESSES: string[] = [
  'hello@example.com',
  'billing@example.com',
  'support@example.org',
]
