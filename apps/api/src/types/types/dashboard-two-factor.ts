import type {
  DashboardTwoFactorChecks,
  DashboardTwoFactorPerson,
  DashboardTwoFactorStates,
} from '#api/types/interfaces/dashboard-two-factor'
import type { GenericEndpointContext } from 'better-auth'

export type DashboardTwoFactorState = DashboardTwoFactorStates[keyof DashboardTwoFactorStates]

export type DashboardTwoFactorCheck = DashboardTwoFactorChecks[keyof DashboardTwoFactorChecks]

export type DashboardTwoFactorConfirm = (
  person: DashboardTwoFactorPerson,
  code: string,
) => Promise<DashboardTwoFactorCheck>

export type DashboardSessionTable = Pick<
  GenericEndpointContext['context']['adapter'],
  'deleteMany'
>
