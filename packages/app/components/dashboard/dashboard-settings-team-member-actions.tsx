import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@repo/ui/components/dropdown-menu'
import type { DashboardSettingsTeamMemberActionsProps } from '@/types/interfaces/dashboard-settings'
import { DASHBOARD_SETTINGS_ASSIGNABLE_ROLES } from '@/constants/dashboard-settings'
import { DASHBOARD_SETTINGS_ROLE_DETAILS } from '@/constants/dashboard-roles'
import { DASHBOARD_MEMBER_ROLES } from '@repo/api/constants/dashboard-sets'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'
import { UserMinus, UserSwitch } from '@phosphor-icons/react'
import { RowActions } from '@repo/ui/components/row-actions'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardSettingsTeamMemberActions({
  member,
  onRole,
  onRemove,
}: DashboardSettingsTeamMemberActionsProps) {
  const owner = member.role === DASHBOARD_MEMBER_ROLES.OWNER

  const pick = (value: string) => {
    const role = DASHBOARD_SETTINGS_ASSIGNABLE_ROLES.find((candidate) => candidate === value)
    if (role) onRole(member, role)
  }

  return (
    <span data-demo={`member-actions-${member.id}`} className="contents">
      <RowActions
        label={m['dashboard.settingsTeamMemberActions.actionsFor']({ name: member.name })}
        always
        contentClassName="w-48"
      >
        {owner ? (
          <MenuActionItem
            icon={UserSwitch}
            label={m['dashboard.settingsTeamMemberActions.changeRole']()}
            reason={m['dashboard.settingsTeamMemberActions.theOwnerKeepsThis']()}
            onSelect={() => undefined}
          />
        ) : (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger data-demo="change-role">
              <UserSwitch aria-hidden />
              {m['dashboard.settingsTeamMemberActions.changeRole2']()}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-44">
              <DropdownMenuRadioGroup value={member.role} onValueChange={pick}>
                {DASHBOARD_SETTINGS_ASSIGNABLE_ROLES.map((role) => (
                  <DropdownMenuRadioItem key={role} value={role} data-demo={`role-${role}`}>
                    {DASHBOARD_SETTINGS_ROLE_DETAILS[role].label()}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
        <DropdownMenuSeparator />
        <MenuActionItem
          icon={UserMinus}
          label={m['dashboard.settingsTeamMemberActions.remove']()}
          variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
          reason={owner ? m['dashboard.settingsTeamMemberActions.theOwnerCannotBe']() : undefined}
          onSelect={() => onRemove(member)}
        />
      </RowActions>
    </span>
  )
}
