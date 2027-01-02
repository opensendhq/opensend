import { DASHBOARD_TEAM_INVITE, DASHBOARD_TEAM_SEE_PLANS } from '@/constants/dashboard-list-copy'
import { DASHBOARD_SETTINGS_TAB_IDS, dashboardSettingsPath } from '@/constants/dashboard'
import type { DashboardSettingsTeamProps } from '@/types/interfaces/dashboard-settings'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import { ActionButton } from '@repo/ui/components/action-button'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { UserPlus } from '@phosphor-icons/react'
import { Link } from 'react-router'

export function DashboardSettingsTeamAction({ team }: DashboardSettingsTeamProps) {
  if (!team.manages) return null

  if (team.alone) {
    return (
      <Button asChild size="sm">
        <Link to={dashboardSettingsPath(DASHBOARD_SETTINGS_TAB_IDS.BILLING)} className="no-underline">
          {team.held ? m['dashboard.settingsUsage.managePlan']() : DASHBOARD_TEAM_SEE_PLANS()}
        </Link>
      </Button>
    )
  }

  return (
    <ActionButton
      size="sm"
      keys={DASHBOARD_ACTION_KEYS}
      data-demo="invite"
      disabled={team.full}
      onClick={() => team.setInviting(true)}
    >
      <UserPlus />
      {DASHBOARD_TEAM_INVITE()}
    </ActionButton>
  )
}
