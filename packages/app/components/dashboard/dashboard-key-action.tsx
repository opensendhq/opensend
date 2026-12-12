import {
  DASHBOARD_ACTION_KEYS,
  dashboardAction,
} from '@/constants/dashboard-actions'
import type { DashboardKeyActionProps } from '@/types/interfaces/dashboard-lists'
import { ActionButton } from '@repo/ui/components/action-button'

export function DashboardKeyAction({ screen, ...props }: DashboardKeyActionProps) {
  const action = dashboardAction(screen)

  if (!action) return null

  return (
    <ActionButton size="sm" keys={DASHBOARD_ACTION_KEYS} {...props}>
      <action.icon />
      {action.label()}
    </ActionButton>
  )
}
