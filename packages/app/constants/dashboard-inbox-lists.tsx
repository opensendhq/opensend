import { getLocale } from '@repo/messages/paraglide/runtime'
import { DASHBOARD_LABEL_DOT_CLASS } from '@/constants/dashboard-inbox-copy'
import { dashboardDayLabel } from '@/constants/dashboard-days'
import { DASHBOARD_DAY_KEY_LENGTH } from '@/constants/dashboard-live'
import type { DashboardBlockedItem, DashboardInboxItem } from '@/types/interfaces/dashboard-inboxes'
import type { DashboardApiInboxLabel } from '@/types/types/dashboard-api'
import { m } from '@repo/messages/paraglide/messages'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import { labelPaint } from '@repo/ui/lib/label-colors'
import type { DataColumn, DataTableSlot } from '@repo/ui/types/types/ui'
import { Plus, Prohibit, Tag } from '@phosphor-icons/react'

export const DASHBOARD_INBOX_COLUMNS = (): DataColumn<DashboardInboxItem>[] => [
  {
    id: 'address',
    header: m['dashboard.inboxes.columns.address'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.address,
  },
  {
    id: 'name',
    header: m['dashboard.inboxes.columns.name'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    stacked: (row) => row.name,
    cell: (row) => row.name,
  },
  {
    id: 'unread',
    header: m['dashboard.inboxes.columns.unread'](),
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.unread.toLocaleString(getLocale()),
  },
  {
    id: 'received',
    header: m['dashboard.inboxes.columns.received'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.received,
  },
]

export const DASHBOARD_LABEL_COLUMNS = (): DataColumn<DashboardApiInboxLabel>[] => [
  {
    id: 'name',
    header: m['dashboard.inbox.labelColumns.name'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => (
      <span className="inline-flex min-w-0 items-center gap-2">
        <span
          aria-hidden
          className={DASHBOARD_LABEL_DOT_CLASS}
          style={{ background: labelPaint(row.color) }}
        />
        <span className="truncate">{row.name}</span>
      </span>
    ),
  },
  {
    id: 'created',
    header: m['dashboard.inbox.labelColumns.created'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => dashboardDayLabel(row.createdAt.slice(0, DASHBOARD_DAY_KEY_LENGTH)),
  },
]

export const DASHBOARD_BLOCKED_COLUMNS = (): DataColumn<DashboardBlockedItem>[] => [
  {
    id: 'sender',
    header: m['dashboard.inbox.blockedColumns.sender'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    width: 'w-full max-w-0 @md:w-1/2',
    cell: (row) => <span className="block truncate">{row.id}</span>,
  },
  {
    id: 'covers',
    header: m['dashboard.inbox.blockedColumns.covers'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) =>
      row.wholeDomain ? m['dashboard.inbox.blockedAll']() : m['dashboard.inbox.blockedOne'](),
  },
]

export const DASHBOARD_BLOCKED_BLANK = (): DataTableSlot => ({
  icon: Prohibit,
  title: m['dashboard.inbox.blockedBlank.title'](),
  description: m['dashboard.inbox.blockedBlank.description'](),
})

export const DASHBOARD_LABELS_BLANK = (onCreate: () => void): DataTableSlot => ({
  icon: Tag,
  title: m['dashboard.inbox.labelsBlank.title'](),
  description: m['dashboard.inbox.labelsBlank.description'](),
  action: { label: m['dashboard.inbox.newLabel'](), onClick: onCreate, icon: Plus },
})
