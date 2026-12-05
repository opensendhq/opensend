import { dashboardStatusOf } from '@/lib/dashboard-status'
import type { DashboardStatusProps } from '@/types/interfaces/dashboard-plan'
import { Hint } from '@repo/ui/components/hint'
import { StatusDot } from '@repo/ui/components/status-dot'

export function DashboardStatus({ unreachable = false, services }: DashboardStatusProps) {
  const status = dashboardStatusOf(unreachable, services)

  return (
    <Hint label={status.label()} side="right">
      <span data-demo="status-mark" className="-m-1.5 flex shrink-0 items-center p-1.5">
        <StatusDot status={status} />
        <span className="sr-only">{status.label()}</span>
      </span>
    </Hint>
  )
}
