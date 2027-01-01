import type { DashboardServerSendingFields } from '@/types/interfaces/dashboard-server'
import type { DashboardServerSendingInput } from '@repo/api/types/interfaces/dashboard-host'
import type { DashboardServerSending } from '@repo/api/types/types/dashboard-host'

export type DashboardServerSendingField =
  DashboardServerSendingFields[keyof DashboardServerSendingFields]

export type DashboardServerSendingBlocked = Partial<Record<DashboardServerSending, string>>

export type DashboardServerSendingSent = Omit<DashboardServerSendingInput, 'sending'>
