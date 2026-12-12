import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardWebhookEvent } from '#api/types/types/dashboard-sets'

export interface DashboardTeller {
  store: DashboardStore
  ports: DashboardPorts
  defer?: (work: Promise<unknown>) => void
}

export interface DashboardToldEvent {
  type: DashboardWebhookEvent
  data: Record<string, unknown>
  id?: string
}
