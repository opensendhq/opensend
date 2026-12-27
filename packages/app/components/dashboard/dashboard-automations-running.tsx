import type { DashboardAutomationsRunningProps } from '@/types/interfaces/dashboard-automations'
import { DASHBOARD_AUTOMATION_STATUSES } from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_AUTOMATIONS_DRAFT_HINT } from '@/constants/dashboard-automations'
import { m } from '@repo/messages/paraglide/messages'
import { Switch } from '@repo/ui/components/switch'
import { Hint } from '@repo/ui/components/hint'

export function DashboardAutomationsRunning({
  automation,
  wanted,
  onChange,
}: DashboardAutomationsRunningProps) {
  const draft = automation.status === DASHBOARD_AUTOMATION_STATUSES.DRAFT
  const running = automation.waiting || automation.status === DASHBOARD_AUTOMATION_STATUSES.ACTIVE

  return (
    <Hint label={draft ? DASHBOARD_AUTOMATIONS_DRAFT_HINT() : undefined}>
      <span className="inline-flex" tabIndex={draft ? 0 : undefined}>
        <Switch
          aria-label={m['dashboard.automationsRunning.run']({ name: automation.name })}
          checked={wanted ?? running}
          disabled={draft || wanted !== null}
          onCheckedChange={(next) => onChange(automation.id, next)}
        />
      </span>
    </Hint>
  )
}
