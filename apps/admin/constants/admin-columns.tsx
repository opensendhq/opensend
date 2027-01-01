import type {
  AdminActivityItem,
  AdminChangeItem,
  AdminDomainEventItem,
  AdminDomainItem,
  AdminDomainListItem,
  AdminEmailAttachmentItem,
  AdminEmailEventItem,
  AdminEmailItem,
  AdminLetterItem,
  AdminMailboxItem,
  AdminMemberItem,
  AdminMembershipItem,
  AdminOrderItem,
  AdminReceivedItem,
  AdminRecordItem,
  AdminSenderItem,
  AdminSessionItem,
  AdminSubscriptionItem,
  AdminSystemMailClickItem,
  AdminSystemMailEventItem,
  AdminSystemMailFeedItem,
  AdminSystemMailItem,
  AdminSystemMailLinkItem,
  AdminUsageItem,
  AdminUserItem,
  AdminVisitAccountItem,
  AdminVisitItem,
  AdminWaitingItem,
  AdminWorkspaceItem,
} from '@/types/interfaces/admin-rows'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { CopyButton } from '@repo/ui/components/copy-button'
import { DATA_CELL_KINDS, DATA_COLUMN_ALIGNS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataCellKind, DataColumn } from '@repo/ui/types/types/ui'

export const adminSystemMailColumns = (scoped: boolean): DataColumn<AdminSystemMailItem>[] => [
  {
    id: 'to',
    header: m['admin.emails.columnTo'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    className: 'max-w-[240px]',
    cell: (row) => row.to,
  },
  ...(scoped
    ? []
    : [
        {
          id: 'letter',
          header: m['admin.systemMails.columnLetter'](),
          kind: DATA_CELL_KINDS.TEXT,
          hideBelow: DATA_HIDE_BELOWS.XL2,
          className: 'max-w-[190px]',
          cell: (row: AdminSystemMailItem) => row.letter,
        },
      ]),
  {
    id: 'subject',
    header: m['admin.emails.columnSubject'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL5,
    cell: (row) => row.subject,
  },
  {
    id: 'status',
    header: m['admin.emails.columnStatus'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.statusBadge}>{row.status}</Badge>,
  },
  {
    id: 'opens',
    header: m['admin.systemMails.columnOpens'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.XL4,
    cell: (row) => row.opens,
  },
  {
    id: 'clicks',
    header: m['admin.systemMails.columnClicks'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.XL4,
    cell: (row) => row.clicks,
  },
  {
    id: 'sent',
    header: m['admin.emails.columnSent'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.XL2,
    cell: (row) => row.sent,
  },
]

export const ADMIN_SYSTEM_MAIL_EVENT_COLUMNS = (): DataColumn<AdminSystemMailEventItem>[] => [
  {
    id: 'event',
    header: m['admin.send.columnEvent'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.eventBadge}>{row.event}</Badge>,
  },
  {
    id: 'detail',
    header: m['admin.send.columnDetail'](),
    kind: DATA_CELL_KINDS.TEXT,
    cell: (row) => row.detail,
  },
  {
    id: 'device',
    header: m['admin.systemMail.columnDevice'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.device,
  },
  {
    id: 'place',
    header: m['admin.systemMail.columnPlace'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.place,
  },
  {
    id: 'when',
    header: m['admin.send.columnWhen'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.when,
  },
]

export const ADMIN_SYSTEM_MAIL_LINK_COLUMNS = (): DataColumn<AdminSystemMailLinkItem>[] => [
  {
    id: 'url',
    header: m['admin.systemMail.columnLink'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.url,
  },
  {
    id: 'label',
    header: m['admin.systemMail.columnLabel'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.label,
  },
  {
    id: 'clicks',
    header: m['admin.systemMails.columnClicks'](),
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.clicks,
  },
  {
    id: 'last',
    header: m['admin.systemMail.columnLast'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.last,
  },
]

export const ADMIN_SYSTEM_MAIL_FEED_COLUMNS = (): DataColumn<AdminSystemMailFeedItem>[] => [
  {
    id: 'event',
    header: m['admin.send.columnEvent'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.eventBadge}>{row.event}</Badge>,
  },
  {
    id: 'to',
    header: m['admin.emails.columnTo'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    className: 'max-w-[220px]',
    cell: (row) => row.to,
  },
  {
    id: 'letter',
    header: m['admin.systemMails.columnLetter'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL2,
    className: 'max-w-[170px]',
    cell: (row) => row.letter,
  },
  {
    id: 'detail',
    header: m['admin.send.columnDetail'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL4,
    cell: (row) => row.detail,
  },
  {
    id: 'device',
    header: m['admin.systemMail.columnDevice'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL5,
    className: 'max-w-[200px]',
    cell: (row) => row.device,
  },
  {
    id: 'when',
    header: m['admin.send.columnWhen'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.when,
  },
]

export const ADMIN_SYSTEM_MAIL_CLICK_COLUMNS = (): DataColumn<AdminSystemMailClickItem>[] => [
  {
    id: 'url',
    header: m['admin.systemMail.columnLink'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    className: 'max-w-[calc(100cqw-5rem)] @md:max-w-[360px]',
    cell: (row) => row.url,
  },
  {
    id: 'label',
    header: m['admin.systemMail.columnLabel'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL4,
    cell: (row) => row.label,
  },
  {
    id: 'letter',
    header: m['admin.systemMails.columnLetter'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL2,
    cell: (row) => row.letter,
  },
  {
    id: 'clicks',
    header: m['admin.systemMails.columnClicks'](),
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.clicks,
  },
  {
    id: 'last',
    header: m['admin.systemMail.columnLast'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.last,
  },
]

export const ADMIN_LETTER_COLUMNS = (): DataColumn<AdminLetterItem>[] => [
  {
    id: 'name',
    header: m['admin.systemMails.columnLetter'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'moment',
    header: m['admin.systemMails.columnMoment'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL5,
    className: 'max-w-[300px]',
    cell: (row) => row.moment,
  },
  {
    id: 'emails',
    header: m['admin.systemMails.sent'](),
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.emails,
  },
  {
    id: 'opened',
    header: m['admin.systemMails.opened'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.opened,
  },
  {
    id: 'clicked',
    header: m['admin.systemMails.clicked'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.clicked,
  },
  {
    id: 'problems',
    header: m['admin.systemMails.problems'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.XL3,
    cell: (row) => row.problems,
  },
  {
    id: 'last',
    header: m['admin.systemMails.columnLastSent'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.XL2,
    cell: (row) => row.last,
  },
]

export const adminWaitingColumns = (scoped: boolean): DataColumn<AdminWaitingItem>[] => [
  ...(scoped
    ? []
    : [
        {
          id: 'workspace',
          header: m['admin.emails.columnWorkspace'](),
          kind: DATA_CELL_KINDS.PRIMARY,
          className: 'max-w-[240px]',
          cell: (row: AdminWaitingItem) => row.workspace,
        },
      ]),
  {
    id: 'letter',
    header: m['admin.systemMails.columnLetter'](),
    kind: scoped ? DATA_CELL_KINDS.PRIMARY : DATA_CELL_KINDS.TEXT,
    cell: (row) => row.letter,
  },
  {
    id: 'to',
    header: m['admin.emails.columnTo'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL4,
    cell: (row) => row.to,
  },
  ...(scoped
    ? []
    : [
        {
          id: 'state',
          header: m['admin.emails.columnStatus'](),
          kind: DATA_CELL_KINDS.BADGE,
          hideBelow: DATA_HIDE_BELOWS.XL3,
          cell: (row: AdminWaitingItem) => <Badge variant={row.stateBadge}>{row.state}</Badge>,
        },
        {
          id: 'tries',
          header: m['admin.systemMails.columnTries'](),
          kind: DATA_CELL_KINDS.NUMBER,
          hideBelow: DATA_HIDE_BELOWS.XL4,
          cell: (row: AdminWaitingItem) => row.tries,
        },
      ]),
  {
    id: 'when',
    header: m['admin.send.columnWhen'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.when,
  },
]

export const adminEmailColumns = (scoped: boolean): DataColumn<AdminEmailItem>[] => [
  {
    id: 'subject',
    header: m['admin.emails.columnSubject'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.subject,
  },
  ...(scoped
    ? []
    : [
        {
          id: 'workspace',
          header: m['admin.emails.columnWorkspace'](),
          kind: DATA_CELL_KINDS.TEXT,
          hideBelow: DATA_HIDE_BELOWS.MD,
          cell: (row: AdminEmailItem) => row.workspace,
        },
      ]),
  {
    id: 'to',
    header: m['admin.emails.columnTo'](),
    kind: DATA_CELL_KINDS.TEXT,
    cell: (row) => row.to,
  },
  {
    id: 'from',
    header: m['admin.emails.columnFrom'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.from,
  },
  {
    id: 'status',
    header: m['admin.emails.columnStatus'](),
    kind: DATA_CELL_KINDS.BADGE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => (
      <span className="flex flex-wrap items-center gap-1.5">
        <Badge variant={row.statusBadge}>{row.status}</Badge>
        {row.test ? <Badge variant="neutral">{m['admin.emails.test']()}</Badge> : null}
      </span>
    ),
  },
  {
    id: 'origin',
    header: m['admin.emails.columnOrigin'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.origin,
  },
  {
    id: 'sent',
    header: m['admin.emails.columnSent'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.sent,
  },
]

export const ADMIN_CHANGE_COLUMNS = (): DataColumn<AdminChangeItem>[] => [
  {
    id: 'what',
    header: m['admin.changes.columnWhat'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => (
      <span className="grid gap-0.5">
        {row.what.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </span>
    ),
  },
  {
    id: 'by',
    header: m['admin.changes.columnBy'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.by,
  },
  {
    id: 'when',
    header: m['admin.changes.columnWhen'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.when,
  },
]

export const ADMIN_USER_COLUMNS = (): DataColumn<AdminUserItem>[] => [
  {
    id: 'email',
    header: m['admin.users.columnEmail'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => (
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate">{row.email}</span>
        {row.admin ? <Badge variant="info">{m['admin.users.admin']()}</Badge> : null}
      </span>
    ),
  },
  {
    id: 'name',
    header: m['admin.users.columnName'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.name,
  },
  {
    id: 'methods',
    header: m['admin.users.columnMethods'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.methods,
  },
  {
    id: 'workspaces',
    header: m['admin.users.columnWorkspaces'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.workspaces,
  },
  {
    id: 'lastSeen',
    header: m['admin.users.columnLastSeen'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.lastSeen,
  },
  {
    id: 'joined',
    header: m['admin.users.columnJoined'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.joined,
  },
]

export const ADMIN_MEMBERSHIP_COLUMNS = (): DataColumn<AdminMembershipItem>[] => [
  {
    id: 'workspace',
    header: m['admin.user.columnWorkspace'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.workspace,
  },
  {
    id: 'plan',
    header: m['admin.user.columnPlan'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.plan,
  },
  {
    id: 'role',
    header: m['admin.user.columnRole'](),
    kind: DATA_CELL_KINDS.TEXT,
    cell: (row) => row.role,
  },
  {
    id: 'state',
    header: m['admin.user.columnState'](),
    kind: DATA_CELL_KINDS.BADGE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => <Badge variant={row.stateBadge}>{row.state}</Badge>,
  },
  {
    id: 'lastActive',
    header: m['admin.user.columnLastActive'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.lastActive,
  },
  {
    id: 'joined',
    header: m['admin.user.columnAdded'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.joined,
  },
]

export const ADMIN_SESSION_COLUMNS = (): DataColumn<AdminSessionItem>[] => [
  {
    id: 'started',
    header: m['admin.user.columnStarted'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.started,
  },
  {
    id: 'state',
    header: m['admin.user.columnSession'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.stateBadge}>{row.state}</Badge>,
  },
  {
    id: 'browser',
    header: m['admin.user.columnBrowser'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.browser,
  },
  {
    id: 'system',
    header: m['admin.user.columnSystem'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.system,
  },
  {
    id: 'address',
    header: m['admin.user.columnAddress'](),
    kind: DATA_CELL_KINDS.MONO,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.address,
  },
  {
    id: 'lastUsed',
    header: m['admin.user.columnLastUsed'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.lastUsed,
  },
  {
    id: 'ends',
    header: m['admin.user.columnEnds'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.ends,
  },
]

const visitAt = (kind: DataCellKind): DataColumn<AdminVisitItem> => ({
  id: 'at',
  header: m['admin.visits.columnAt'](),
  kind,
  cell: (row) => row.at,
})

const visitPage = (kind: DataCellKind): DataColumn<AdminVisitItem> => ({
  id: 'page',
  header: m['admin.visits.columnPage'](),
  kind,
  cell: (row) => row.page,
})

const visitVisitor = (): DataColumn<AdminVisitItem> => ({
  id: 'visitor',
  header: m['admin.visits.columnVisitor'](),
  kind: DATA_CELL_KINDS.TEXT,
  hideBelow: DATA_HIDE_BELOWS.SM,
  cell: (row) => row.visitor,
})

const visitPlace = (): DataColumn<AdminVisitItem> => ({
  id: 'place',
  header: m['admin.visits.columnPlace'](),
  kind: DATA_CELL_KINDS.TEXT,
  hideBelow: DATA_HIDE_BELOWS.MD,
  cell: (row) => row.place,
})

const visitDevice = (): DataColumn<AdminVisitItem> => ({
  id: 'device',
  header: m['admin.visits.columnDevice'](),
  kind: DATA_CELL_KINDS.TEXT,
  hideBelow: DATA_HIDE_BELOWS.LG,
  cell: (row) => row.device,
})

const visitSource = (): DataColumn<AdminVisitItem> => ({
  id: 'source',
  header: m['admin.visits.columnSource'](),
  kind: DATA_CELL_KINDS.TEXT,
  hideBelow: DATA_HIDE_BELOWS.XL,
  cell: (row) => row.source,
})

export const ADMIN_VISIT_COLUMNS = (): DataColumn<AdminVisitItem>[] => [
  visitPage(DATA_CELL_KINDS.PRIMARY),
  visitVisitor(),
  visitPlace(),
  visitDevice(),
  visitSource(),
  visitAt(DATA_CELL_KINDS.DATE),
]

export const ADMIN_USER_VISIT_COLUMNS = (): DataColumn<AdminVisitItem>[] => [
  visitAt(DATA_CELL_KINDS.PRIMARY),
  visitPage(DATA_CELL_KINDS.MONO),
  visitPlace(),
  visitDevice(),
  visitSource(),
]

export const ADMIN_NETWORK_VISIT_COLUMNS = (): DataColumn<AdminVisitItem>[] => [
  visitAt(DATA_CELL_KINDS.PRIMARY),
  visitPage(DATA_CELL_KINDS.MONO),
  visitVisitor(),
  visitDevice(),
]

export const ADMIN_VISIT_ACCOUNT_COLUMNS = (): DataColumn<AdminVisitAccountItem>[] => [
  {
    id: 'account',
    header: m['admin.visit.columnAccount'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.account,
  },
  {
    id: 'visits',
    header: m['admin.visit.columnVisits'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    cell: (row) => row.visits,
  },
  {
    id: 'lastAt',
    header: m['admin.visit.columnLastAt'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.lastAt,
  },
]

export const ADMIN_WORKSPACE_COLUMNS = (): DataColumn<AdminWorkspaceItem>[] => [
  {
    id: 'name',
    header: m['admin.workspaces.columnName'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'plan',
    header: m['admin.workspaces.columnPlan'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.planBadge}>{row.plan}</Badge>,
  },
  {
    id: 'owner',
    header: m['admin.workspaces.columnOwner'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.owner,
  },
  {
    id: 'members',
    header: m['admin.workspaces.columnMembers'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.members,
  },
  {
    id: 'domains',
    header: m['admin.workspaces.columnDomains'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.domains,
  },
  {
    id: 'sent',
    header: m['admin.workspaces.columnSent'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.sent,
  },
  {
    id: 'created',
    header: m['admin.workspaces.columnCreated'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.created,
  },
]

export const ADMIN_MEMBER_COLUMNS = (): DataColumn<AdminMemberItem>[] => [
  {
    id: 'email',
    header: m['admin.workspace.columnMember'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.email,
  },
  {
    id: 'name',
    header: m['admin.workspace.columnName'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.name,
  },
  {
    id: 'role',
    header: m['admin.workspace.columnRole'](),
    kind: DATA_CELL_KINDS.TEXT,
    cell: (row) => row.role,
  },
  {
    id: 'state',
    header: m['admin.workspace.columnState'](),
    kind: DATA_CELL_KINDS.BADGE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => <Badge variant={row.stateBadge}>{row.state}</Badge>,
  },
  {
    id: 'twoFactor',
    header: m['admin.workspace.columnTwoFactor'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.twoFactor,
  },
  {
    id: 'lastActive',
    header: m['admin.workspace.columnLastActive'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.lastActive,
  },
  {
    id: 'joined',
    header: m['admin.workspace.columnAdded'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.joined,
  },
]

export const ADMIN_DOMAIN_COLUMNS = (): DataColumn<AdminDomainItem>[] => [
  {
    id: 'name',
    header: m['admin.workspace.columnDomain'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'state',
    header: m['admin.workspace.columnDomainState'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.stateBadge}>{row.state}</Badge>,
  },
  {
    id: 'region',
    header: m['admin.workspace.columnRegion'](),
    kind: DATA_CELL_KINDS.MONO,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.region,
  },
  {
    id: 'added',
    header: m['admin.workspace.columnAdded'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.added,
  },
]

export const ADMIN_DOMAIN_LIST_COLUMNS = (): DataColumn<AdminDomainListItem>[] => [
  {
    id: 'name',
    header: m['admin.domains.columnDomain'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'workspace',
    header: m['admin.domains.columnWorkspace'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.workspace,
  },
  {
    id: 'state',
    header: m['admin.domains.columnState'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.stateBadge}>{row.state}</Badge>,
  },
  {
    id: 'records',
    header: m['admin.domains.columnRecords'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.records,
  },
  {
    id: 'receiving',
    header: m['admin.domains.columnReceiving'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.receiving,
  },
  {
    id: 'region',
    header: m['admin.domains.columnRegion'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.region,
  },
  {
    id: 'added',
    header: m['admin.domains.columnAdded'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.added,
  },
]

export const ADMIN_RECORD_COLUMNS = (): DataColumn<AdminRecordItem>[] => [
  {
    id: 'type',
    header: m['admin.domain.columnType'](),
    kind: DATA_CELL_KINDS.MONO,
    cell: (row) => row.type,
  },
  {
    id: 'host',
    header: m['admin.domain.columnHost'](),
    kind: DATA_CELL_KINDS.MONO,
    cell: (row) => (
      <span className="flex min-w-0 items-center gap-1.5">
        <span className="truncate">{row.host}</span>
        {row.host ? <CopyButton value={row.host} /> : null}
      </span>
    ),
  },
  {
    id: 'value',
    header: m['admin.domain.columnValue'](),
    kind: DATA_CELL_KINDS.MONO,
    cell: (row) => (
      <span className="flex min-w-0 items-center gap-1.5">
        <span className="max-w-md truncate">{row.value}</span>
        {row.value ? <CopyButton value={row.value} /> : null}
      </span>
    ),
  },
  {
    id: 'priority',
    header: m['admin.domain.columnPriority'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.priority,
  },
  {
    id: 'ttl',
    header: m['admin.domain.columnTtl'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.ttl,
  },
  {
    id: 'state',
    header: m['admin.domain.columnState'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.stateBadge}>{row.state}</Badge>,
  },
]

export const ADMIN_DOMAIN_EVENT_COLUMNS = (): DataColumn<AdminDomainEventItem>[] => [
  {
    id: 'title',
    header: m['admin.domain.columnEvent'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.title,
  },
  {
    id: 'state',
    header: m['admin.domain.columnState'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.stateBadge}>{row.state}</Badge>,
  },
  {
    id: 'detail',
    header: m['admin.domain.columnDetail'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.detail,
  },
  {
    id: 'when',
    header: m['admin.domain.columnWhen'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.when,
  },
]

export const ADMIN_MAILBOX_COLUMNS = (): DataColumn<AdminMailboxItem>[] => [
  {
    id: 'address',
    header: m['admin.mailboxes.columnAddress'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.address,
  },
  {
    id: 'received',
    header: m['admin.mailboxes.columnReceived'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    cell: (row) => row.received,
  },
  {
    id: 'spam',
    header: m['admin.mailboxes.columnSpam'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.spam,
  },
  {
    id: 'first',
    header: m['admin.mailboxes.columnFirst'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.first,
  },
  {
    id: 'last',
    header: m['admin.mailboxes.columnLast'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.last,
  },
]

export const ADMIN_RECEIVED_COLUMNS = (): DataColumn<AdminReceivedItem>[] => [
  {
    id: 'subject',
    header: m['admin.received.columnSubject'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.subject,
  },
  {
    id: 'from',
    header: m['admin.received.columnFrom'](),
    kind: DATA_CELL_KINDS.TEXT,
    cell: (row) => row.from,
  },
  {
    id: 'to',
    header: m['admin.received.columnTo'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.to,
  },
  {
    id: 'marks',
    header: '',
    headerLabel: m['admin.received.spam'](),
    kind: DATA_CELL_KINDS.BADGE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => (
      <span className="flex flex-wrap items-center gap-1.5">
        {row.spam ? <Badge variant="warning">{m['admin.received.spam']()}</Badge> : null}
        {row.cut ? <Badge variant="neutral">{m['admin.received.cut']()}</Badge> : null}
      </span>
    ),
  },
  {
    id: 'files',
    header: m['admin.received.columnFiles'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.files,
  },
  {
    id: 'size',
    header: m['admin.received.columnSize'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.size,
  },
  {
    id: 'received',
    header: m['admin.received.columnReceived'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.received,
  },
]

const ADMIN_SENDER_RATE_COLUMNS = (): DataColumn<AdminSenderItem>[] => [
  {
    id: 'delivered',
    header: m['admin.home.delivered'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.XL4,
    cell: (row) => row.delivered,
  },
  {
    id: 'opened',
    header: m['admin.home.columnOpened'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.XL3,
    cell: (row) => row.opened,
  },
  {
    id: 'clicked',
    header: m['admin.home.columnClicked'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.XL3,
    cell: (row) => row.clicked,
  },
]

export const adminSenderColumns = (wide: boolean): DataColumn<AdminSenderItem>[] => [
  {
    id: 'name',
    header: m['admin.home.columnWorkspace'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    className: 'max-w-[180px] @4xl:max-w-[235px]',
    cell: (row) => row.name,
  },
  {
    id: 'sent',
    header: m['admin.home.columnSent'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    cell: (row) => row.sent,
  },
  ...(wide ? ADMIN_SENDER_RATE_COLUMNS() : []),
  {
    id: 'bounced',
    header: m['admin.home.columnBounced'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.bounced,
  },
  {
    id: 'complained',
    header: m['admin.home.columnComplained'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.complained,
  },
]

const activityWhat = (): DataColumn<AdminActivityItem> => ({
  id: 'what',
  header: m['admin.activity.columnWhat'](),
  kind: DATA_CELL_KINDS.PRIMARY,
  cell: (row) => row.what,
})

const activityKind = (): DataColumn<AdminActivityItem> => ({
  id: 'kind',
  header: m['admin.activity.columnKind'](),
  kind: DATA_CELL_KINDS.BADGE,
  cell: (row) => <Badge variant="neutral">{row.kind}</Badge>,
})

const activityWhere = (): DataColumn<AdminActivityItem> => ({
  id: 'where',
  header: m['admin.activity.columnWhere'](),
  kind: DATA_CELL_KINDS.MONO,
  hideBelow: DATA_HIDE_BELOWS.MD,
  cell: (row) => row.where,
})

const activityAt = (): DataColumn<AdminActivityItem> => ({
  id: 'at',
  header: m['admin.activity.columnAt'](),
  kind: DATA_CELL_KINDS.DATE,
  cell: (row) => row.at,
})

export const ADMIN_ACTIVITY_COLUMNS = (): DataColumn<AdminActivityItem>[] => [
  activityWhat(),
  activityKind(),
  activityWhere(),
  {
    id: 'outcome',
    header: m['admin.activity.columnOutcome'](),
    kind: DATA_CELL_KINDS.BADGE,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) =>
      row.outcomeBadge ? <Badge variant={row.outcomeBadge}>{row.outcome}</Badge> : row.outcome,
  },
  {
    id: 'place',
    header: m['admin.activity.columnPlace'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.place,
  },
  activityAt(),
]

export const ADMIN_ACTIVITY_AROUND_COLUMNS = (): DataColumn<AdminActivityItem>[] => [
  activityWhat(),
  activityKind(),
  activityWhere(),
  activityAt(),
]

export const ADMIN_ORDER_COLUMNS = (): DataColumn<AdminOrderItem>[] => [
  {
    id: 'product',
    header: m['admin.billing.columnProduct'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.product,
  },
  {
    id: 'amount',
    header: m['admin.billing.columnAmount'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    cell: (row) => row.amount,
  },
  {
    id: 'state',
    header: m['admin.billing.columnState'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.stateBadge}>{row.state}</Badge>,
  },
  {
    id: 'reason',
    header: m['admin.billing.columnReason'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.reason,
  },
  {
    id: 'refunded',
    header: m['admin.billing.columnRefunded'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.refunded,
  },
  {
    id: 'number',
    header: m['admin.billing.columnNumber'](),
    kind: DATA_CELL_KINDS.MONO,
    hideBelow: DATA_HIDE_BELOWS.XL,
    cell: (row) => row.number,
  },
  {
    id: 'at',
    header: m['admin.billing.columnAt'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.at,
  },
]

export const ADMIN_SUBSCRIPTION_COLUMNS = (): DataColumn<AdminSubscriptionItem>[] => [
  {
    id: 'product',
    header: m['admin.billing.columnProduct'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.product,
  },
  {
    id: 'amount',
    header: m['admin.billing.columnAmount'](),
    kind: DATA_CELL_KINDS.TEXT,
    cell: (row) => row.amount,
  },
  {
    id: 'state',
    header: m['admin.billing.columnState'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.stateBadge}>{row.state}</Badge>,
  },
  {
    id: 'started',
    header: m['admin.billing.columnStarted'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.started,
  },
  {
    id: 'periodEnd',
    header: m['admin.billing.columnPeriodEnd'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.periodEnd,
  },
  {
    id: 'ends',
    header: m['admin.billing.columnEnds'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.ends,
  },
]

export const ADMIN_USAGE_COLUMNS = (): DataColumn<AdminUsageItem>[] => [
  {
    id: 'at',
    header: m['admin.billing.columnAt'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.at,
  },
  {
    id: 'emails',
    header: m['admin.billing.columnUnits'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    cell: (row) => row.emails,
  },
  {
    id: 'state',
    header: m['admin.billing.columnState'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.stateBadge}>{row.state}</Badge>,
  },
]

export const ADMIN_EMAIL_EVENT_COLUMNS = (): DataColumn<AdminEmailEventItem>[] => [
  {
    id: 'status',
    header: m['admin.send.columnEvent'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={row.statusBadge}>{row.status}</Badge>,
  },
  {
    id: 'detail',
    header: m['admin.send.columnDetail'](),
    kind: DATA_CELL_KINDS.TEXT,
    cell: (row) => row.detail,
  },
  {
    id: 'when',
    header: m['admin.send.columnWhen'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.when,
  },
]

export const ADMIN_EMAIL_ATTACHMENT_COLUMNS = (): DataColumn<AdminEmailAttachmentItem>[] => [
  {
    id: 'name',
    header: m['admin.send.columnFile'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'type',
    header: m['admin.send.columnType'](),
    kind: DATA_CELL_KINDS.TEXT,
    cell: (row) => row.type,
  },
  {
    id: 'size',
    header: m['admin.send.columnSize'](),
    kind: DATA_CELL_KINDS.NUMBER,
    align: DATA_COLUMN_ALIGNS.END,
    cell: (row) => row.size,
  },
]
