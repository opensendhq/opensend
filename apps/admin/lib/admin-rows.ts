import {
  ADMIN_ACTIVITY_KIND_LABELS,
  ADMIN_ACTIVITY_OUTCOME_LOOKS,
  ADMIN_ACTIVITY_WAY_LABELS,
  ADMIN_BILLING_REASON_LABELS,
  ADMIN_BOT_LABELS,
  ADMIN_BOT_REASON_LABELS,
  ADMIN_BROWSER_LABELS,
  ADMIN_CHANGE_FIELD_LABELS,
  ADMIN_DEVICE_LABELS,
  ADMIN_DOMAIN_STATE_LOOKS,
  ADMIN_EMAIL_ORIGIN_LABELS,
  ADMIN_EMAIL_STATUS_LOOKS,
  ADMIN_INTERVAL_LABELS,
  ADMIN_LETTER_LABELS,
  ADMIN_LETTER_MOMENTS,
  ADMIN_MEMBER_STATE_LOOKS,
  ADMIN_METHOD_LABELS,
  ADMIN_NOTICE_STATE_LOOKS,
  ADMIN_ORDER_STATUS_LOOKS,
  ADMIN_PLAN_LABELS,
  ADMIN_REGION_LABELS,
  ADMIN_ROLE_LABELS,
  ADMIN_SESSION_ENDED_LOOK,
  ADMIN_SESSION_LIVE_LOOK,
  ADMIN_SUBSCRIPTION_STATUS_LOOKS,
  ADMIN_SYSTEM_LABELS,
  ADMIN_SYSTEM_MAIL_EVENT_STATUSES,
  ADMIN_SYSTEM_MAIL_STATUS_LOOKS,
  ADMIN_SYSTEM_MAIL_VIA_LABELS,
  ADMIN_USAGE_STATE_LOOKS,
} from '@/constants/admin-labels'
import { ADMIN_NO_KINDS } from '@/constants/admin-data'
import {
  adminAgo,
  adminCount,
  adminCountry,
  adminDay,
  adminLabel,
  adminList,
  adminLook,
  adminMoment,
  adminMoney,
  adminShare,
} from '@/lib/admin-format'
import { adminGivenUpPath, adminMailProblems } from '@/lib/admin-system-mails'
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
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_NO_SOURCE, ADMIN_UNKNOWN } from '@repo/api/constants/admin-contract'
import { DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_NOTICE_OUTCOMES } from '@repo/api/constants/dashboard-notices'
import { DASHBOARD_UNPAID_PLAN } from '@repo/api/constants/dashboard-defaults'
import { DASHBOARD_SENDING_LIMITS, dashboardPlanOffer } from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_SYSTEM_MAIL_UNKEPT } from '@repo/api/constants/dashboard-system-mail-log'
import { fillPath } from '@repo/api/constants/paths'
import type {
  AdminActivityRow,
  AdminBillingOrder,
  AdminBillingSubscription,
  AdminBillingUsage,
  AdminChange,
  AdminChangeField,
  AdminDomainEvent,
  AdminDomainRecord,
  AdminDomainRow,
  AdminEmailAttachment,
  AdminEmailEvent,
  AdminEmailRow,
  AdminMailboxRow,
  AdminReceivedRow,
  AdminSender,
  AdminSystemMailClick,
  AdminSystemMailEvent,
  AdminSystemMailFeedRow,
  AdminSystemMailLetter,
  AdminSystemMailLink,
  AdminSystemMailRow,
  AdminSystemMailWaiting,
  AdminSystemMailWorkspace,
  AdminUserMembership,
  AdminUserRow,
  AdminUserSession,
  AdminVisitAccount,
  AdminVisitRow,
  AdminWorkspaceDomain,
  AdminWorkspaceMember,
  AdminWorkspacePlan,
  AdminWorkspaceRow,
} from '@repo/api/types/interfaces/admin-contract'
import { m } from '@repo/messages/paraglide/messages'
import { formatBytes } from '@repo/ui/lib/files'
import type { BadgeProps } from '@repo/ui/types/interfaces/ui'

export const adminPlanLabel = (id: string | null, name: string = ''): string => {
  if (!id || id === ADMIN_UNKNOWN) return m['admin.list.unknown']()
  if (Object.hasOwn(ADMIN_PLAN_LABELS, id)) return adminLabel(ADMIN_PLAN_LABELS, id)
  return dashboardPlanOffer(id)?.name ?? (name || id)
}

export const adminPlanBadge = (id: string | null): BadgeProps['variant'] => {
  if ((dashboardPlanOffer(id ?? '')?.priceCents ?? 0) > 0) return 'success'
  return id === DASHBOARD_UNPAID_PLAN.id ? 'warning' : 'neutral'
}

export const adminUsageGoesOn = (plan: AdminWorkspacePlan, limitId: string): boolean =>
  !plan.owes &&
  (dashboardPlanOffer(plan.id)?.extraEmailCents ?? null) !== null &&
  DASHBOARD_SENDING_LIMITS.some((id) => id === limitId)

export const adminUserItem = (row: AdminUserRow): AdminUserItem => ({
  id: row.id,
  email: row.email,
  name: row.name,
  methods: adminList(ADMIN_METHOD_LABELS, row.methods),
  workspaces: adminCount(row.workspaces),
  lastSeen: adminAgo(row.lastSeenAt),
  joined: adminDay(row.createdAt),
  admin: row.admin,
})

export const adminMembershipItem = (row: AdminUserMembership): AdminMembershipItem => {
  const look = adminLook(ADMIN_MEMBER_STATE_LOOKS, row.status)
  return {
    id: row.workspaceId,
    workspace: row.workspaceName ?? m['admin.user.workspaceGone'](),
    plan: row.workspaceName === null ? '' : adminPlanLabel(row.plan),
    role: adminLabel(ADMIN_ROLE_LABELS, row.role),
    state: look.label(),
    stateBadge: look.badge,
    lastActive: adminAgo(row.lastActiveAt),
    joined: adminDay(row.joinedAt),
  }
}

export const adminSessionItem = (row: AdminUserSession): AdminSessionItem => {
  const look = row.live ? ADMIN_SESSION_LIVE_LOOK : ADMIN_SESSION_ENDED_LOOK
  return {
    id: row.id,
    started: adminMoment(row.createdAt),
    lastUsed: adminAgo(row.lastUsedAt),
    ends: adminDay(row.expiresAt),
    address: row.address ?? m['admin.list.unknown'](),
    browser: adminLabel(ADMIN_BROWSER_LABELS, row.browser),
    system: adminLabel(ADMIN_SYSTEM_LABELS, row.system),
    state: look.label(),
    stateBadge: look.badge,
  }
}

export const adminBotLabel = (bot: string | null, reason: string | null): string =>
  bot ? adminLabel(ADMIN_BOT_LABELS, bot) : adminLabel(ADMIN_BOT_REASON_LABELS, reason ?? '')

export const adminVisitorOf = (row: AdminVisitRow): string => {
  if (row.bot || row.botReason) {
    return m['admin.visits.botVisitor']({ bot: adminBotLabel(row.bot, row.botReason) })
  }
  if (row.userId) return row.email ?? m['admin.visits.gone']()
  return row.known ? m['admin.visits.known']() : m['admin.visits.anonymous']()
}

export const adminPlaceOf = (city: string | null, countryCode: string | null): string =>
  city ? m['admin.visits.placeOf']({ city, country: adminCountry(countryCode) }) : adminCountry(countryCode)

export const adminDeviceOf = (row: Pick<AdminVisitRow, 'browser' | 'system'>): string =>
  m['admin.visits.deviceOn']({
    browser: adminLabel(ADMIN_BROWSER_LABELS, row.browser),
    system: adminLabel(ADMIN_SYSTEM_LABELS, row.system),
  })

export const adminDeviceText = (row: Pick<AdminVisitRow, 'browser' | 'system' | 'device'>): string =>
  [row.browser, row.system, row.device].every((kind) => ADMIN_NO_KINDS.includes(kind))
    ? m['admin.list.unknown']()
    : `${adminDeviceOf(row)}, ${adminLabel(ADMIN_DEVICE_LABELS, row.device)}`

export const adminSourceOf = (host: string | null): string =>
  !host || host === ADMIN_NO_SOURCE ? m['admin.visits.direct']() : host

export const adminVisitItem = (row: AdminVisitRow): AdminVisitItem => ({
  id: row.id,
  at: adminMoment(row.at),
  page: row.path || m['admin.list.unknown'](),
  visitor: adminVisitorOf(row),
  place: adminPlaceOf(row.city, row.countryCode),
  device: adminDeviceText(row),
  source: adminSourceOf(row.referrerHost),
})

export const adminDomainListItem = (row: AdminDomainRow): AdminDomainListItem => {
  const look = adminLook(ADMIN_DOMAIN_STATE_LOOKS, row.status)
  return {
    id: row.id,
    name: row.name || m['admin.list.unknown'](),
    workspace: row.workspaceName ?? m['admin.domains.workspaceGone'](),
    state: look.label(),
    stateBadge: look.badge,
    records: m['admin.domains.records']({
      verified: adminCount(row.recordsVerified),
      total: adminCount(row.records),
    }),
    receiving: row.receiving ? m['admin.list.yes']() : m['admin.list.no'](),
    region: adminLabel(ADMIN_REGION_LABELS, row.region),
    added: adminDay(row.createdAt),
  }
}

export const adminRecordItem = (row: AdminDomainRecord, index: number): AdminRecordItem => {
  const look = adminLook(ADMIN_DOMAIN_STATE_LOOKS, row.status)
  return {
    id: row.id || String(index),
    type: row.type || m['admin.list.unknown'](),
    host: row.host,
    value: row.value,
    priority: row.priority === null ? '' : String(row.priority),
    ttl: row.ttl,
    state: look.label(),
    stateBadge: look.badge,
  }
}

export const adminDomainEventItem = (row: AdminDomainEvent, index: number): AdminDomainEventItem => {
  const look = adminLook(ADMIN_DOMAIN_STATE_LOOKS, row.status)
  return {
    id: row.id || String(index),
    title: row.title || m['admin.list.unknown'](),
    detail: row.detail,
    state: look.label(),
    stateBadge: look.badge,
    when: adminMoment(row.at),
  }
}

export const adminMailboxItem = (row: AdminMailboxRow): AdminMailboxItem => ({
  id: row.address,
  address: row.address,
  received: adminCount(row.received),
  spam: adminCount(row.spam),
  first: adminMoment(row.firstAt),
  last: adminMoment(row.lastAt),
})

export const adminReceivedItem = (row: AdminReceivedRow): AdminReceivedItem => ({
  id: row.id,
  received: adminMoment(row.receivedAt),
  from: row.fromName ? m['admin.received.named']({ name: row.fromName, address: row.from }) : row.from,
  to: row.to,
  subject: row.subject || m['admin.emails.noSubject'](),
  size: formatBytes(row.size),
  files: adminCount(row.files),
  spam: row.spam,
  cut: row.truncated,
})

const recipientsOf = (row: AdminEmailRow): string => {
  const [first] = row.to
  if (!first) return row.recipients > 0 ? adminCount(row.recipients) : m['admin.emails.nobody']()
  const more = row.recipients - 1
  return more > 0 ? m['admin.emails.more']({ first, count: adminCount(more) }) : first
}

export const adminMailWorkspace = (workspace: AdminSystemMailWorkspace | null): string =>
  workspace ? workspace.name || workspace.id : m['admin.list.none']()

export const adminSystemMailItem = (row: AdminSystemMailRow): AdminSystemMailItem => {
  const look = ADMIN_SYSTEM_MAIL_STATUS_LOOKS[row.status]
  return {
    id: row.id,
    to: row.to || m['admin.list.unknown'](),
    letter: adminLabel(ADMIN_LETTER_LABELS, row.letter),
    subject: row.subject || m['admin.emails.noSubject'](),
    status: look.label(),
    statusBadge: look.badge,
    opens: adminCount(row.opens),
    clicks: adminCount(row.clicks),
    sent: adminMoment(row.createdAt),
  }
}

const joinedFacts = (...parts: (string | null)[]): string =>
  parts.filter((part): part is string => Boolean(part)).join(', ')

export const adminSystemMailEventItem = (event: AdminSystemMailEvent): AdminSystemMailEventItem => {
  const look = adminLook(ADMIN_SYSTEM_MAIL_STATUS_LOOKS, ADMIN_SYSTEM_MAIL_EVENT_STATUSES[event.type] ?? '')
  return {
    id: event.id,
    event: look.label(),
    eventBadge: look.badge,
    detail:
      event.url ??
      event.detail ??
      (event.via ? adminLabel(ADMIN_SYSTEM_MAIL_VIA_LABELS, event.via) : m['admin.list.none']()),
    place: joinedFacts(event.city, event.region, event.country, event.ip) || m['admin.list.none'](),
    device: joinedFacts(event.client, event.device, event.os) || m['admin.list.none'](),
    when: adminMoment(event.at),
  }
}

export const adminSystemMailLinkItem = (link: AdminSystemMailLink): AdminSystemMailLinkItem => ({
  id: link.url,
  url: link.url,
  label: link.label ?? m['admin.list.none'](),
  clicks: adminCount(link.clicks),
  last: adminMoment(link.lastAt),
})

export const adminSystemMailFeedItem = (row: AdminSystemMailFeedRow): AdminSystemMailFeedItem => ({
  ...adminSystemMailEventItem(row),
  mailId: row.mail.id,
  to: row.mail.to || m['admin.list.unknown'](),
  letter: adminLabel(ADMIN_LETTER_LABELS, row.mail.letter),
})

export const adminSystemMailClickItem = (row: AdminSystemMailClick): AdminSystemMailClickItem => ({
  ...adminSystemMailLinkItem(row),
  id: `${row.letter} ${row.url}`,
  letter: adminLabel(ADMIN_LETTER_LABELS, row.letter),
})

const lastSentOf = ({ letter, lastAt }: AdminSystemMailLetter): string => {
  if (DASHBOARD_SYSTEM_MAIL_UNKEPT.includes(letter)) return m['admin.systemMails.notKept']()
  return lastAt ? adminMoment(lastAt) : m['admin.systemMails.notInTime']()
}

export const adminLetterItem = (row: AdminSystemMailLetter): AdminLetterItem => ({
  id: row.letter,
  name: adminLabel(ADMIN_LETTER_LABELS, row.letter),
  moment: Object.hasOwn(ADMIN_LETTER_MOMENTS, row.letter)
    ? adminLabel(ADMIN_LETTER_MOMENTS, row.letter)
    : '',
  known: Object.hasOwn(ADMIN_LETTER_LABELS, row.letter),
  emails: adminCount(row.emails),
  opened: adminCount(row.opened),
  clicked: adminCount(row.clicked),
  problems: adminCount(adminMailProblems(row)),
  last: lastSentOf(row),
})

export const adminWaitingItem = (row: AdminSystemMailWaiting): AdminWaitingItem => {
  const look = ADMIN_NOTICE_STATE_LOOKS[row.state]
  return {
    id: row.id,
    letterId: row.letter,
    letter: adminLabel(ADMIN_LETTER_LABELS, row.letter),
    workspaceId: row.workspace.id,
    workspace: adminMailWorkspace(row.workspace),
    closed: row.workspace.name === null,
    givenUp: row.state === DASHBOARD_NOTICE_OUTCOMES.GIVEN_UP,
    to: row.to || m['admin.systemMails.toLater'](),
    state: look.label(),
    stateBadge: look.badge,
    when: adminMoment(row.dueAt ?? row.updatedAt),
    tries: adminCount(row.tries),
  }
}

export const adminWaitingPath = (row: AdminWaitingItem): string | undefined => {
  if (row.givenUp) return adminGivenUpPath(row.letterId, row.workspaceId)
  return row.closed ? undefined : fillPath(ADMIN_APP_PATHS.WORKSPACE, { id: row.workspaceId })
}

export const adminEmailItem = (row: AdminEmailRow): AdminEmailItem => {
  const look = adminLook(ADMIN_EMAIL_STATUS_LOOKS, row.status)
  return {
    id: row.id,
    workspaceId: row.workspaceId,
    workspace: row.workspaceName || row.workspaceId,
    sent: adminMoment(row.createdAt),
    to: recipientsOf(row),
    subject: row.subject || m['admin.emails.noSubject'](),
    from: row.from || m['admin.list.unknown'](),
    status: look.label(),
    statusBadge: look.badge,
    origin: adminLabel(ADMIN_EMAIL_ORIGIN_LABELS, row.origin),
    test: row.mode === DASHBOARD_MODES.TEST,
  }
}

const changeValueOf = (value: string | boolean): string => {
  if (typeof value === 'boolean') return value ? m['admin.changes.on']() : m['admin.changes.off']()
  return value || m['admin.changes.none']()
}

const changeLineOf = (field: AdminChangeField): string =>
  m['admin.changes.field']({
    field: adminLabel(ADMIN_CHANGE_FIELD_LABELS, field.field),
    from: changeValueOf(field.from),
    to: changeValueOf(field.to),
  })

export const adminChangeItem = (row: AdminChange): AdminChangeItem => ({
  id: row.id,
  when: adminMoment(row.at),
  by: row.adminName || row.adminEmail,
  what: row.fields.map(changeLineOf),
})

export const adminVisitAccountItem = (row: AdminVisitAccount): AdminVisitAccountItem => ({
  id: row.userId,
  account: row.email ?? m['admin.visits.gone'](),
  visits: adminCount(row.visits),
  lastAt: adminAgo(row.lastAt),
})

export const adminWorkspaceItem = (row: AdminWorkspaceRow): AdminWorkspaceItem => ({
  id: row.id,
  name: row.name || m['admin.workspaces.unnamed'](),
  plan: adminPlanLabel(row.plan.id, row.plan.name),
  planBadge: adminPlanBadge(row.plan.id),
  owner: row.owner?.email || m['admin.workspaces.noOwner'](),
  members: adminCount(row.members),
  domains: adminCount(row.domains),
  sent: adminCount(row.sent),
  created: adminDay(row.createdAt),
})

export const adminMemberItem = (row: AdminWorkspaceMember): AdminMemberItem => {
  const look = adminLook(ADMIN_MEMBER_STATE_LOOKS, row.status)
  return {
    id: row.id,
    userId: row.userId,
    email: row.email,
    name: row.name,
    role: adminLabel(ADMIN_ROLE_LABELS, row.role),
    state: look.label(),
    stateBadge: look.badge,
    twoFactor: row.twoFactor ? m['admin.list.on']() : m['admin.list.off'](),
    lastActive: adminAgo(row.lastActiveAt),
    joined: adminDay(row.joinedAt),
  }
}

export const adminDomainItem = (row: AdminWorkspaceDomain): AdminDomainItem => {
  const look = adminLook(ADMIN_DOMAIN_STATE_LOOKS, row.status)
  return {
    id: row.id,
    name: row.name,
    state: look.label(),
    stateBadge: look.badge,
    region: row.region,
    added: adminDay(row.createdAt),
  }
}

export const adminSenderItem = (row: AdminSender): AdminSenderItem => ({
  id: row.workspaceId,
  name: row.name ?? m['admin.home.senderGone'](),
  sent: adminCount(row.sent),
  delivered: adminShare(row.delivered, row.sent),
  opened: adminShare(row.opened, row.delivered),
  clicked: adminShare(row.clicked, row.delivered),
  bounced: adminShare(row.bounced, row.sent),
  complained: adminShare(row.complained, row.sent),
})

export const adminActivityWhere = (row: Pick<AdminActivityRow, 'path' | 'query' | 'via'>): string => {
  if (row.path) return row.query ? m['admin.activity.pathQuery']({ path: row.path, query: row.query }) : row.path
  return row.via ? adminLabel(ADMIN_ACTIVITY_WAY_LABELS, row.via) : m['admin.list.unknown']()
}

export const adminActivityItem = (row: AdminActivityRow): AdminActivityItem => {
  const outcome = row.outcome ? adminLook(ADMIN_ACTIVITY_OUTCOME_LOOKS, row.outcome) : null
  return {
    id: row.id,
    at: adminMoment(row.at),
    kind: adminLabel(ADMIN_ACTIVITY_KIND_LABELS, row.kind),
    what: row.name || m['admin.list.unknown'](),
    where: adminActivityWhere(row),
    outcome: outcome ? outcome.label() : '',
    outcomeBadge: outcome?.badge ?? null,
    place: adminPlaceOf(row.city, row.countryCode),
    device: adminDeviceText(row),
  }
}

export const adminOrderItem = (row: AdminBillingOrder): AdminOrderItem => {
  const look = adminLook(ADMIN_ORDER_STATUS_LOOKS, row.status)
  return {
    id: row.id,
    at: adminDay(row.at),
    number: row.number ?? m['admin.list.none'](),
    product: row.product ?? m['admin.list.unknown'](),
    reason: row.reason ? adminLabel(ADMIN_BILLING_REASON_LABELS, row.reason) : m['admin.list.unknown'](),
    amount: adminMoney(row.totalCents, row.currency),
    refunded: row.refundedCents > 0 ? adminMoney(row.refundedCents, row.currency) : m['admin.list.none'](),
    state: look.label(),
    stateBadge: look.badge,
  }
}

const subscriptionEnds = (row: AdminBillingSubscription): string => {
  if (row.endedAt) return m['admin.billing.endedOn']({ day: adminDay(row.endedAt) })
  return row.endsAt
    ? m['admin.billing.endsOn']({ day: adminDay(row.endsAt) })
    : m['admin.billing.renews']()
}

export const adminSubscriptionItem = (row: AdminBillingSubscription): AdminSubscriptionItem => {
  const look = adminLook(ADMIN_SUBSCRIPTION_STATUS_LOOKS, row.status)
  const amount = adminMoney(row.amountCents, row.currency)
  return {
    id: row.id,
    product: row.product ?? m['admin.list.unknown'](),
    amount: row.interval
      ? m['admin.billing.amountEvery']({ amount, interval: adminLabel(ADMIN_INTERVAL_LABELS, row.interval) })
      : amount,
    started: adminDay(row.startedAt),
    periodEnd: adminDay(row.periodEnd),
    ends: subscriptionEnds(row),
    state: look.label(),
    stateBadge: look.badge,
  }
}

export const adminUsageItem = (row: AdminBillingUsage): AdminUsageItem => {
  const look = ADMIN_USAGE_STATE_LOOKS[row.state]
  return {
    id: row.id,
    at: adminMoment(row.at),
    emails: adminCount(row.emails),
    state: look.label(),
    stateBadge: look.badge,
  }
}

export const adminEmailEventItem = (event: AdminEmailEvent, index: number): AdminEmailEventItem => {
  const look = adminLook(ADMIN_EMAIL_STATUS_LOOKS, event.status)
  return {
    id: String(index),
    status: look.label(),
    statusBadge: look.badge,
    detail: event.detail || m['admin.list.none'](),
    when: adminMoment(event.at),
  }
}

export const adminEmailAttachmentItem = (
  file: AdminEmailAttachment,
  index: number,
): AdminEmailAttachmentItem => ({
  id: String(index),
  name: file.filename || m['admin.list.unknown'](),
  type: file.contentType ?? m['admin.list.unknown'](),
  size: file.size === null ? m['admin.list.unknown']() : formatBytes(file.size),
})
