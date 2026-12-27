import type { DashboardSettingsRoleDetail } from '@/types/interfaces/dashboard-settings'
import type { DashboardMemberRole } from '@repo/api/types/types/dashboard-sets'
import { DASHBOARD_MEMBER_ROLES } from '@repo/api/constants/dashboard-sets'
import { Crown, Eye, ShieldCheck, User } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_SETTINGS_ROLE_DETAILS: Record<
  DashboardMemberRole,
  DashboardSettingsRoleDetail
> = {
  [DASHBOARD_MEMBER_ROLES.OWNER]: {
    label: () => m['dashboard.settings.roleDetails.owner.label'](),
    summary: () => m['dashboard.settings.roleDetails.owner.summary'](),
    icon: Crown,
  },
  [DASHBOARD_MEMBER_ROLES.ADMIN]: {
    label: () => m['dashboard.settings.roleDetails.admin.label'](),
    summary: () => m['dashboard.settings.roleDetails.admin.summary'](),
    icon: ShieldCheck,
  },
  [DASHBOARD_MEMBER_ROLES.MEMBER]: {
    label: () => m['dashboard.settings.roleDetails.member.label'](),
    summary: () => m['dashboard.settings.roleDetails.member.summary'](),
    icon: User,
  },
  [DASHBOARD_MEMBER_ROLES.VIEWER]: {
    label: () => m['dashboard.settings.roleDetails.viewer.label'](),
    summary: () => m['dashboard.settings.roleDetails.viewer.summary'](),
    icon: Eye,
  },
}
