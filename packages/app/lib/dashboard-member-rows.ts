import type {
  DashboardSettingsInvitation,
  DashboardSettingsMember,
} from '@/types/interfaces/dashboard-settings'
import { DASHBOARD_SETTINGS_INVITATION_DAYS } from '@/constants/dashboard-settings'
import type { DashboardApiMember } from '@/types/types/dashboard-api'
import { dashboardAgo, dashboardDay } from '@/lib/dashboard-format'
import { DAY_MS } from '@repo/ui/constants/lib'

export const memberRowOf = (
  member: DashboardApiMember,
  viewer: string,
): DashboardSettingsMember => ({
  id: member.id,
  name: member.name,
  email: member.email,
  role: member.role,
  joined: dashboardDay(member.createdAt),
  active: dashboardAgo(member.lastActiveAt),
  you: member.email === viewer,
})

export const invitationRowOf = (member: DashboardApiMember): DashboardSettingsInvitation => {
  const sent = member.invitedAt ?? member.createdAt
  return {
    id: member.id,
    email: member.email,
    role: member.role,
    invitedBy: member.invitedBy,
    sent: dashboardAgo(sent),
    expires: dashboardDay(
      new Date(
        new Date(sent).getTime() + DASHBOARD_SETTINGS_INVITATION_DAYS * DAY_MS,
      ).toISOString(),
    ),
    link: member.invitationUrl,
  }
}
