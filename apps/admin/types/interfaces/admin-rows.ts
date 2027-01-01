import type { BadgeProps } from '@repo/ui/types/interfaces/ui'

export interface AdminUserItem {
  id: string
  email: string
  name: string
  methods: string
  workspaces: string
  lastSeen: string
  joined: string
  admin: boolean
}

export interface AdminSystemMailItem {
  id: string
  to: string
  letter: string
  subject: string
  status: string
  statusBadge: BadgeProps['variant']
  opens: string
  clicks: string
  sent: string
}

export interface AdminSystemMailEventItem {
  id: string
  event: string
  eventBadge: BadgeProps['variant']
  detail: string
  place: string
  device: string
  when: string
}

export interface AdminSystemMailLinkItem {
  id: string
  url: string
  label: string
  clicks: string
  last: string
}

export interface AdminSystemMailFeedItem extends AdminSystemMailEventItem {
  mailId: string
  to: string
  letter: string
}

export interface AdminSystemMailClickItem extends AdminSystemMailLinkItem {
  letter: string
}

export interface AdminLetterItem {
  id: string
  name: string
  moment: string
  known: boolean
  emails: string
  opened: string
  clicked: string
  problems: string
  last: string
}

export interface AdminWaitingItem {
  id: string
  letterId: string
  letter: string
  workspaceId: string
  workspace: string
  closed: boolean
  givenUp: boolean
  to: string
  state: string
  stateBadge: BadgeProps['variant']
  when: string
  tries: string
}

export interface AdminEmailItem {
  id: string
  workspaceId: string
  workspace: string
  sent: string
  to: string
  subject: string
  from: string
  status: string
  statusBadge: BadgeProps['variant']
  origin: string
  test: boolean
}

export interface AdminDomainListItem {
  id: string
  name: string
  workspace: string
  state: string
  stateBadge: BadgeProps['variant']
  records: string
  receiving: string
  region: string
  added: string
}

export interface AdminRecordItem {
  id: string
  type: string
  host: string
  value: string
  priority: string
  ttl: string
  state: string
  stateBadge: BadgeProps['variant']
}

export interface AdminDomainEventItem {
  id: string
  title: string
  detail: string
  state: string
  stateBadge: BadgeProps['variant']
  when: string
}

export interface AdminMailboxItem {
  id: string
  address: string
  received: string
  spam: string
  first: string
  last: string
}

export interface AdminReceivedItem {
  id: string
  received: string
  from: string
  to: string
  subject: string
  size: string
  files: string
  spam: boolean
  cut: boolean
}

export interface AdminChangeItem {
  id: string
  when: string
  by: string
  what: string[]
}

export interface AdminMembershipItem {
  id: string
  workspace: string
  plan: string
  role: string
  state: string
  stateBadge: BadgeProps['variant']
  lastActive: string
  joined: string
}

export interface AdminSessionItem {
  id: string
  started: string
  lastUsed: string
  ends: string
  address: string
  browser: string
  system: string
  state: string
  stateBadge: BadgeProps['variant']
}

export interface AdminVisitItem {
  id: string
  at: string
  page: string
  visitor: string
  place: string
  device: string
  source: string
}

export interface AdminVisitAccountItem {
  id: string
  account: string
  visits: string
  lastAt: string
}

export interface AdminWorkspaceItem {
  id: string
  name: string
  plan: string
  planBadge: BadgeProps['variant']
  owner: string
  members: string
  domains: string
  sent: string
  created: string
}

export interface AdminMemberItem {
  id: string
  userId: string | null
  email: string
  name: string
  role: string
  state: string
  stateBadge: BadgeProps['variant']
  twoFactor: string
  lastActive: string
  joined: string
}

export interface AdminDomainItem {
  id: string
  name: string
  state: string
  stateBadge: BadgeProps['variant']
  region: string
  added: string
}

export interface AdminSenderItem {
  id: string
  name: string
  sent: string
  delivered: string
  opened: string
  clicked: string
  bounced: string
  complained: string
}

export interface AdminActivityItem {
  id: string
  at: string
  kind: string
  what: string
  where: string
  outcome: string
  outcomeBadge: BadgeProps['variant'] | null
  place: string
  device: string
}

export interface AdminOrderItem {
  id: string
  at: string
  number: string
  product: string
  reason: string
  amount: string
  refunded: string
  state: string
  stateBadge: BadgeProps['variant']
}

export interface AdminSubscriptionItem {
  id: string
  product: string
  amount: string
  started: string
  periodEnd: string
  ends: string
  state: string
  stateBadge: BadgeProps['variant']
}

export interface AdminUsageItem {
  id: string
  at: string
  emails: string
  state: string
  stateBadge: BadgeProps['variant']
}

export interface AdminEmailEventItem {
  id: string
  status: string
  statusBadge: BadgeProps['variant']
  detail: string
  when: string
}

export interface AdminEmailAttachmentItem {
  id: string
  name: string
  type: string
  size: string
}
