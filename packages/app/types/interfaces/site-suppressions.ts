import type { DashboardSuppressionReason } from '@repo/api/types/types/dashboard-sets'

export interface SiteSuppressionsSteps {
  READ: 'read'
  ADD: 'add'
  REMOVE: 'remove'
}

export interface SiteSuppressionsListProps {
  reasons?: DashboardSuppressionReason[]
}
