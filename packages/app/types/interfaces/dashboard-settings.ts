import type {
  DashboardAssignableRole,
  DashboardImportResource,
  DashboardMemberRole,
  DashboardMemberStatus,
} from '@repo/api/types/types/dashboard-sets'
import type { DashboardFilterPair } from '@/types/types/list-params'
import type { DashboardApiImport, DashboardApiInventory } from '@/types/types/dashboard-api'
import type { DashboardSettingsInvoiceStatus } from '@/types/types/dashboard-settings'
import type { Icon } from '@phosphor-icons/react'
import type { BadgeProps } from '@repo/ui/types/interfaces/ui'
import type { ReactNode } from 'react'

export interface DashboardLimitNoticeProps {
  children: ReactNode
}

export interface DashboardSettingsUsageMeterSpec {
  id: string
  label: string
  plural: string
  singular?: string
  icon: Icon
  caption: string
  resets: boolean
}

export interface DashboardSettingsUsageMeter extends DashboardSettingsUsageMeterSpec {
  used: number
  limit: number | null
  goesOn: boolean
  format?: (value: number) => string
}

export interface DashboardSettingsUsageGroup {
  id: string
  title: string
  description: string
  meters: DashboardSettingsUsageMeterSpec[]
}

export interface DashboardSettingsUsageFigure {
  id: string
  label: string
  value: string
  detail?: string
  loading?: boolean
}

export interface DashboardSettingsUsageSender {
  id: string
  domain: string
  sent: number
  share: number
  delivered: string
  bounced: string
}

export interface DashboardSettingsUsageRowProps {
  meter: DashboardSettingsUsageMeter
}

export interface DashboardSettingsInvoiceStatuses {
  PAID: 'paid'
  DUE: 'due'
}

export interface DashboardSettingsInvoice {
  id: string
  number: string
  date: string
  description: string
  amount: number
  status: DashboardSettingsInvoiceStatus
}

export interface DashboardSettingsBadgeDetail {
  label: () => string
  variant: NonNullable<BadgeProps['variant']>
}

export interface DashboardSettingsRoleDetail {
  label: () => string
  summary: () => string
  icon: Icon
}

export interface DashboardSettingsMember {
  id: string
  name: string
  email: string
  role: DashboardMemberRole
  status: DashboardMemberStatus
  joined: string
  active: string
  invitation: DashboardSettingsInvitation | null
  you: boolean
}

export interface DashboardSettingsInvitation {
  by: string
  expires: string
  link: string | null
}

export interface DashboardSettingsTeamMemberActionsProps {
  member: DashboardSettingsMember
  onRole: (member: DashboardSettingsMember, role: DashboardAssignableRole) => void
  onRemove: (member: DashboardSettingsMember) => void
}

export interface DashboardSettingsTeamInvitationActionsProps {
  member: DashboardSettingsMember
  invitation: DashboardSettingsInvitation
  manages: boolean
  onResend: (member: DashboardSettingsMember) => void
  onRevoke: (member: DashboardSettingsMember) => void
}

export interface DashboardTeamState {
  members: DashboardSettingsMember[] | undefined
  loading: boolean
  failed: boolean
  retry: () => void
  manages: boolean
  alone: boolean
  full: boolean
  held: string | null
  seats: string | null
  inviting: boolean
  setInviting: (open: boolean) => void
  sending: boolean
  invite: (email: string, role: DashboardAssignableRole) => void
  changeRole: (member: DashboardSettingsMember, role: DashboardAssignableRole) => void
  resend: (member: DashboardSettingsMember) => void
  removing: boolean
  remove: (member: DashboardSettingsMember, done: () => void) => void
}

export interface DashboardTeamFilters {
  query: string
  setQuery: (query: string) => void
  status: DashboardFilterPair
  role: DashboardFilterPair
  matches: (member: DashboardSettingsMember) => boolean
}

export interface DashboardSettingsTeamProps {
  team: DashboardTeamState
}

export interface DashboardSettingsTeamMembersProps extends DashboardSettingsTeamProps {
  matches: (member: DashboardSettingsMember) => boolean
}

export interface DashboardSettingsTeamToolbarProps {
  filters: DashboardTeamFilters
  shortcut?: boolean
}

export interface DashboardTeamInviteFieldsProps {
  email: string
  role: DashboardAssignableRole
  problem: string
  autoFocus: boolean
  onEmail: (email: string) => void
  onRole: (role: string) => void
}

export interface DashboardSettingsTeamInviteDialogProps {
  linked?: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  members: string[]
  invited: string[]
  busy: boolean
  onInvite: (email: string, role: DashboardAssignableRole) => void
}

export interface DashboardSettingsConnection {
  id: string
  name: () => string
  description: () => string
  icon: Icon
  guide: string
}

export interface DashboardSettingsIntegrationsRowProps {
  icon: Icon
  title: string
  description: string
  badge?: ReactNode
  action?: ReactNode
  children?: ReactNode
}

export interface DashboardImportReportProps {
  entry: DashboardApiImport
}

export interface DashboardImportPickProps {
  inventory: DashboardApiInventory
  picked: readonly DashboardImportResource[]
  onPick: (resource: DashboardImportResource, on: boolean) => void
}
