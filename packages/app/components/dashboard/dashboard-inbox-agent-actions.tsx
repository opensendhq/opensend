import {
  DASHBOARD_AGENT_ACTION_LOOKS,
  DASHBOARD_AGENT_ACTION_ORDER,
} from '@/constants/dashboard-inbox-copy'
import type { DashboardInboxAgentActionsProps } from '@/types/interfaces/dashboard-inboxes'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { m } from '@repo/messages/paraglide/messages'
import { Switch } from '@repo/ui/components/switch'

export function DashboardInboxAgentActions({
  values,
  disabled,
  onChange,
}: DashboardInboxAgentActionsProps) {
  return (
    <div data-demo="agent-actions">
      <SettingsSection
        title={m['dashboard.inbox.actionsTitle']()}
        description={m['dashboard.inbox.actionsDescription']()}
      >
        {DASHBOARD_AGENT_ACTION_ORDER.map((action) => {
          const look = DASHBOARD_AGENT_ACTION_LOOKS[action]
          return (
            <SettingsRow
              key={action}
              icon={look.icon}
              label={look.label()}
              hint={look.hint()}
              action={
                <Switch
                  aria-label={look.label()}
                  checked={values.actions.includes(action)}
                  disabled={disabled}
                  onCheckedChange={(on) =>
                    onChange({
                      actions: on
                        ? [...values.actions, action]
                        : values.actions.filter((other) => other !== action),
                    })
                  }
                />
              }
            />
          )
        })}
      </SettingsSection>
    </div>
  )
}
