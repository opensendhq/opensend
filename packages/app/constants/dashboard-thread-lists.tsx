import { DashboardAssignee } from '@/components/dashboard/dashboard-assignee'
import { DashboardForwardAddress } from '@/components/dashboard/dashboard-forward-address'
import { DashboardThreadPeople } from '@/components/dashboard/dashboard-thread-people'
import { DashboardThreadSubject } from '@/components/dashboard/dashboard-thread-subject'
import {
  DASHBOARD_FOLDER_LOOKS,
  DASHBOARD_THREAD_NEED_COPY,
} from '@/constants/dashboard-thread-copy'
import { DASHBOARD_NO_MATCHES } from '@/constants/dashboard-lists'
import { DASHBOARD_DRAFT_KIND_LABELS } from '@/constants/dashboard-inbox-copy'
import type { DashboardDraftItem } from '@/types/interfaces/dashboard-inboxes'
import type { DashboardThreadItem } from '@/types/interfaces/dashboard-threads'
import type { DashboardThreadNeed } from '@/types/types/dashboard-threads'
import type { DashboardInboxFolder } from '@repo/api/types/types/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn, DataTableSlot } from '@repo/ui/types/types/ui'
import { NotePencil, Robot, Tray } from '@phosphor-icons/react'
import { DASHBOARD_INBOX_FOLDERS } from '@repo/api/constants/dashboard-inboxes'

export const DASHBOARD_THREAD_COLUMNS = (): DataColumn<DashboardThreadItem>[] => [
  {
    id: 'people',
    header: m['dashboard.threads.columns.people'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    width: 'w-full max-w-0 @lg:w-[30%]',
    cell: (row) => <DashboardThreadPeople thread={row} />,
  },
  {
    id: 'subject',
    header: m['dashboard.threads.columns.subject'](),
    kind: DATA_CELL_KINDS.TEXT,
    width: 'w-[70%] max-w-0',
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => <DashboardThreadSubject thread={row} />,
  },
  {
    id: 'assignee',
    header: m['dashboard.threads.columns.assignee'](),
    kind: DATA_CELL_KINDS.BADGE,
    width: 'w-[96px]',
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => <DashboardAssignee member={row.assignee} />,
  },
  {
    id: 'active',
    header: m['dashboard.threads.columns.active'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.active,
  },
]

export const dashboardThreadsEmpty = (
  narrowed: boolean,
  folder: DashboardInboxFolder | null,
  agentHref: string | null = null,
): DataTableSlot => {
  if (narrowed || !folder) return DASHBOARD_NO_MATCHES()
  const look = DASHBOARD_FOLDER_LOOKS[folder]
  const offered = folder === DASHBOARD_INBOX_FOLDERS.INBOX && agentHref !== null
  return {
    icon: look.icon,
    title: look.emptyTitle(),
    description: look.emptyLine(),
    ...(offered && {
      action: { label: m['dashboard.inbox.setUpAgent'](), href: agentHref, icon: Robot },
    }),
  }
}

export const dashboardThreadsAwaited = (address: string): DataTableSlot => ({
  icon: Tray,
  title: m['dashboard.threads.waitingBlank.title'](),
  description: m['dashboard.threads.waitingBlank.line'](),
  content: <DashboardForwardAddress address={address} className="w-[min(26rem,calc(100vw-7rem))]" />,
})

export const dashboardThreadsUnasked = (need: DashboardThreadNeed): DataTableSlot => ({
  ...DASHBOARD_NO_MATCHES(),
  title: DASHBOARD_THREAD_NEED_COPY[need].title(),
  description: DASHBOARD_THREAD_NEED_COPY[need].line(),
})

export const DASHBOARD_DRAFT_COLUMNS = (): DataColumn<DashboardDraftItem>[] => [
  {
    id: 'to',
    header: m['dashboard.drafts.columns.to'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    width: 'w-full max-w-0 @lg:w-[30%]',
    cell: (row) => (
      <>
        <span className="block truncate">{row.to}</span>
        <span className="text-muted-foreground block truncate font-normal @lg:hidden">
          {row.subject}
        </span>
      </>
    ),
  },
  {
    id: 'subject',
    header: m['dashboard.drafts.columns.subject'](),
    kind: DATA_CELL_KINDS.TEXT,
    width: 'w-[70%] max-w-0',
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => (
      <>
        <span className="text-foreground">{row.subject}</span>
        {row.snippet ? (
          <span data-private className="ml-2">
            {row.snippet}
          </span>
        ) : null}
      </>
    ),
  },
  {
    id: 'kind',
    header: m['dashboard.drafts.columns.kind'](),
    kind: DATA_CELL_KINDS.BADGE,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => <Badge variant="neutral">{DASHBOARD_DRAFT_KIND_LABELS[row.kind]()}</Badge>,
  },
  {
    id: 'author',
    header: m['dashboard.drafts.columns.author'](),
    kind: DATA_CELL_KINDS.TEXT,
    width: 'w-[140px]',
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => (row.byAgent ? <Badge variant="info">{row.author}</Badge> : row.author),
  },
  {
    id: 'edited',
    header: m['dashboard.drafts.columns.edited'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.edited,
  },
]

export const DASHBOARD_DRAFTS_BLANK = (): DataTableSlot => ({
  icon: NotePencil,
  title: m['dashboard.drafts.blank.title'](),
  description: m['dashboard.drafts.blank.line'](),
})
