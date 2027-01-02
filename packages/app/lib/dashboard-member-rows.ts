import type {
  DashboardSettingsInvitation,
  DashboardSettingsMember,
} from '@/types/interfaces/dashboard-settings'
import { DASHBOARD_SETTINGS_INVITATION_DAYS } from '@/constants/dashboard-settings'
import { DASHBOARD_MEMBER_STATUSES } from '@repo/api/constants/dashboard-sets'
import type { DashboardApiMember } from '@/types/types/dashboard-api'
import { dashboardAgo, dashboardDay } from '@/lib/dashboard-format'
import { m } from '@repo/messages/paraglide/messages'
import { DAY_MS } from '@repo/ui/constants/lib'

const sentAt = (member: DashboardApiMember): string => member.invitedAt ?? member.createdAt

const endOf = (member: DashboardApiMember): string =>
  new Date(
    new Date(sentAt(member)).getTime() + DASHBOARD_SETTINGS_INVITATION_DAYS * DAY_MS,
  ).toISOString()

const invitationOf = (member: DashboardApiMember): DashboardSettingsInvitation => ({
  by: member.invitedBy,
  expires: dashboardDay(endOf(member)),
  link: member.invitationUrl,
})

const endLineOf = (member: DashboardApiMember, now: number): string => {
  const end = endOf(member)
  const day = dashboardDay(end)
  return Date.parse(end) > now
    ? m['dashboard.settingsTeam.expires']({ day })
    : m['dashboard.settingsTeam.expired']({ day })
}

export const memberRowOf = (
  member: DashboardApiMember,
  viewer: string,
  now: number,
): DashboardSettingsMember => {
  const invited = member.status === DASHBOARD_MEMBER_STATUSES.INVITED
  return {
    id: member.id,
    name: member.name,
    email: member.email,
    role: member.role,
    status: member.status,
    joined: invited ? endLineOf(member, now) : dashboardDay(member.createdAt),
    active: invited
      ? m['dashboard.settingsTeam.invitedAgo']({ ago: dashboardAgo(sentAt(member)) })
      : dashboardAgo(member.lastActiveAt),
    invitation: invited ? invitationOf(member) : null,
    you: member.email === viewer,
  }
}
