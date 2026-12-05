import { DASHBOARD_AUTOMATIONS_DRAFT_HINT } from '@/constants/dashboard-automations'
import type { DashboardAutomationsRunningProps } from '@/types/interfaces/dashboard-automations'
import { DASHBOARD_AUTOMATION_STATUSES } from '@repo/api/constants/dashboard-automations'
import { Hint } from '@repo/ui/components/hint'
import { Switch } from '@repo/ui/components/switch'

export function DashboardAutomationsRunning({
  automation,
  busy,
  onChange,
}: DashboardAutomationsRunningProps) {
  const draft = automation.status === DASHBOARD_AUTOMATION_STATUSES.DRAFT

  return (
    <Hint label={draft ? DASHBOARD_AUTOMATIONS_DRAFT_HINT : undefined}>
      <span className="inline-flex" tabIndex={draft ? 0 : undefined}>
        <Switch
          aria-label={`Run ${automation.name}`}
          checked={automation.status === DASHBOARD_AUTOMATION_STATUSES.ACTIVE}
          disabled={draft || busy}
          onCheckedChange={(running) => onChange(automation.id, running)}
        />
      </span>
    </Hint>
  )
}
