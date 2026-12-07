import type { DashboardApiServerSending } from '@/types/types/dashboard-api'
import type { DashboardServerSending } from '@repo/api/types/types/dashboard-host'

export interface DashboardServerSendingChoice {
  value: DashboardServerSending
  label: string
  description: string
}

export interface DashboardServerSendingProps {
  initial?: DashboardServerSending
  wide?: boolean
  onSaved?: () => void
}

export interface DashboardServerSendingState {
  loading: boolean
  failed: boolean
  retry: () => void
  owner: boolean
  data: DashboardApiServerSending | undefined
  way: DashboardServerSending
  key: string
  problem: string
  blocked: Partial<Record<DashboardServerSending, string>>
  idle: boolean
  saving: boolean
  choose: (way: string) => void
  setKey: (key: string) => void
  save: () => void
}
