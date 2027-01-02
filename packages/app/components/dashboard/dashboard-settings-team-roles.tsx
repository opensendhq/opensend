import type { DashboardSettingsTeamProps } from '@/types/interfaces/dashboard-settings'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { DASHBOARD_SETTINGS_ROLE_ORDER } from '@/constants/dashboard-settings'
import { DASHBOARD_SETTINGS_ROLE_DETAILS } from '@/constants/dashboard-roles'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'

export function DashboardSettingsTeamRoles({ team }: DashboardSettingsTeamProps) {
  const countOf = (count: number): string =>
    count === 1
      ? m['dashboard.settingsTeam.person']({ count })
      : m['dashboard.settingsTeam.people']({ count })

  return (
    <SettingsSection className="mb-0">
      {DASHBOARD_SETTINGS_ROLE_ORDER.map((role) => {
        const { label, icon, summary } = DASHBOARD_SETTINGS_ROLE_DETAILS[role]
        const held = team.members?.filter((member) => !member.invitation && member.role === role)
        return (
          <SettingsRow
            key={role}
            label={label()}
            icon={icon}
            value={summary()}
            badge={
              held ? (
                <Badge variant="neutral">
                  <AnimatedNumber value={countOf(held.length)} />
                </Badge>
              ) : undefined
            }
          />
        )
      })}
    </SettingsSection>
  )
}
