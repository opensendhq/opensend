import type { DashboardApiService } from '@/types/types/dashboard-api'
import type { StatusState } from '@repo/ui/types/interfaces/status'

export interface DashboardService {
  id: string
  label: string
  status: StatusState
}

export interface DashboardStatusProps {
  unreachable?: boolean
  services?: DashboardApiService[]
}
