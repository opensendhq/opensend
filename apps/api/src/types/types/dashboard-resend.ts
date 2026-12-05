import type {
  DashboardResendErrors,
  DashboardResendNouns,
  DashboardResendRequest,
} from '#api/types/interfaces/dashboard-resend'

export type DashboardResendErrorName = DashboardResendErrors[keyof DashboardResendErrors]

export type DashboardResendNoun = DashboardResendNouns[keyof DashboardResendNouns]

export type DashboardResendCall = (input: unknown) => Promise<unknown>

export type DashboardResendAnswer = (
  request: DashboardResendRequest,
  call: DashboardResendCall,
) => Promise<unknown>
