import type { DashboardInboxForwardFieldProps } from '@/types/interfaces/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'
import { SwitchField } from '@repo/ui/components/switch-field'

export function DashboardInboxForwardField({
  domain,
  checked,
  onChange,
}: DashboardInboxForwardFieldProps) {
  const hint = domain.sendsOnly
    ? domain.turnsOn
      ? m['dashboard.inboxes.forwardUntilLine']({ domain: domain.name })
      : m['dashboard.inboxes.forwardOnlyLine']({ domain: domain.name })
    : checked
      ? m['dashboard.inboxes.forwardOnLine']()
      : domain.turnsOn
        ? m['dashboard.inboxes.forwardOffLine']({ domain: domain.name })
        : m['dashboard.inboxes.forwardLine']({ domain: domain.name })

  return (
    <SwitchField
      label={m['dashboard.inboxes.forward']()}
      hint={hint}
      checked={checked}
      disabled={domain.sendsOnly}
      onCheckedChange={onChange}
    />
  )
}
