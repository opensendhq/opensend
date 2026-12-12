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

export interface AdminEmailItem {
  id: string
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
  bounced: string
  complained: string
}
