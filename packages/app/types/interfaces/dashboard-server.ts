import type { DashboardApiServer, DashboardApiServerSending } from '@/types/types/dashboard-api'
import type { DashboardServerSending } from '@repo/api/types/types/dashboard-host'
import type { Icon } from '@phosphor-icons/react'
import type { FormEvent } from 'react'

export interface DashboardServerLimitsProps {
  entries: DashboardApiServer['limits']
  valueOf: (entry: DashboardApiServer['limits'][number]) => string
  disabled: boolean
  idle: boolean
  busy: boolean
  onChange: (id: string, value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export interface DashboardServerSendingChoice {
  value: DashboardServerSending
  label: string
  description: string
  icon?: Icon
}

export interface DashboardServerSendingSoon {
  id: string
  label: string
  description: string
  mark: string
}

export interface DashboardServerSendingChoicesProps {
  value: DashboardServerSending
  blocked: Partial<Record<DashboardServerSending, string>>
  disabled: boolean
  onValueChange: (value: string) => void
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
  keyed: boolean
  saved: boolean
  viaOpenEmail: boolean
  key: string
  problem: string
  blocked: Partial<Record<DashboardServerSending, string>>
  idle: boolean
  saving: boolean
  choose: (way: string) => void
  setKey: (key: string) => void
  save: () => void
}

export interface DashboardServerSmtpProps {
  smtp: DashboardApiServerSending['smtp'] | undefined
}
