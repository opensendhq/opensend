import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type { DashboardSettingsBadgeDetail } from '@/types/interfaces/dashboard-settings'
import type { DashboardMemberStatus } from '@repo/api/types/types/dashboard-sets'
import { DASHBOARD_MEMBER_ROLES, DASHBOARD_MEMBER_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_SETTINGS_ROLE_DETAILS } from '@/constants/dashboard-roles'
import { DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import type { DataTableSlot } from '@repo/ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'

export const DASHBOARD_TEAM_STATUSES: string[] = valuesOf(DASHBOARD_MEMBER_STATUSES)

export const DASHBOARD_TEAM_ROLES: string[] = valuesOf(DASHBOARD_MEMBER_ROLES)

export const DASHBOARD_TEAM_STATUS_DETAILS: Record<
  DashboardMemberStatus,
  DashboardSettingsBadgeDetail
> = {
  [DASHBOARD_MEMBER_STATUSES.ACTIVE]: {
    label: () => m['dashboard.settings.memberStatuses.active'](),
    variant: 'outlineGood',
  },
  [DASHBOARD_MEMBER_STATUSES.INVITED]: {
    label: () => m['dashboard.settings.memberStatuses.invited'](),
    variant: 'outlineWarn',
  },
}

export const DASHBOARD_TEAM_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.settingsTeam.everyStatus'](),
    description: '',
  },
  ...valuesOf(DASHBOARD_MEMBER_STATUSES).map((status) => ({
    value: status,
    label: DASHBOARD_TEAM_STATUS_DETAILS[status].label(),
    description: '',
  })),
]

export const DASHBOARD_TEAM_ROLE_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.settingsTeam.everyRole'](),
    description: '',
  },
  ...valuesOf(DASHBOARD_MEMBER_ROLES).map((role) => ({
    value: role,
    label: DASHBOARD_SETTINGS_ROLE_DETAILS[role].label(),
    description: '',
  })),
]

export const DASHBOARD_TEAM_NO_MATCH = (): DataTableSlot => ({
  tone: 'search',
  title: m['dashboard.settingsTeam.nobodyMatches'](),
  description: m['dashboard.settingsTeam.tryAnotherFilter'](),
})
