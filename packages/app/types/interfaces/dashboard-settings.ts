import type {
  DashboardAssignableRole,
  DashboardImportResource,
  DashboardMemberRole,
} from '@repo/api/types/types/dashboard-sets'
import type { DashboardApiImport, DashboardApiInventory } from '@/types/types/dashboard-api'
import type { DashboardSettingsConnectionStatus, DashboardSettingsInvoiceStatus } from '@/types/types/dashboard-settings'
import type { Icon } from '@phosphor-icons/react'
import type { BadgeProps } from '@repo/ui/types/interfaces/ui'
import type { ReactNode } from 'react'

export interface DashboardSettingsUsageMeterSpec {
  id: string
  label: string
  plural: string
  icon: Icon
  caption: string
  resets: boolean
}

export interface DashboardSettingsUsageMeter extends DashboardSettingsUsageMeterSpec {
  used: number
  limit: number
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
  detail: string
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
  REFUNDED: 'refunded'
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
  label: string
  variant: NonNullable<BadgeProps['variant']>
}

export interface DashboardSettingsRoleDetail {
  label: string
  summary: string
  icon: Icon
}

export interface DashboardSettingsMember {
  id: string
  name: string
  email: string
  role: DashboardMemberRole
  joined: string
  active: string
  you: boolean
}

export interface DashboardSettingsInvitation {
  id: string
  email: string
  role: DashboardMemberRole
  invitedBy: string
  sent: string
  expires: string
  link: string | null
}

export interface DashboardSettingsTeamMemberActionsProps {
  member: DashboardSettingsMember
  onRole: (member: DashboardSettingsMember, role: DashboardAssignableRole) => void
  onRemove: (member: DashboardSettingsMember) => void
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

export interface DashboardSettingsConnectionStatuses {
  DISCONNECTED: 'disconnected'
  CONNECTED: 'connected'
  PAUSED: 'paused'
}

export interface DashboardSettingsConnection {
  id: string
  name: string
  description: string
  icon: Icon
  status: DashboardSettingsConnectionStatus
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
