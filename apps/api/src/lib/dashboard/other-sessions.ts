import { DASHBOARD_CREDENTIAL_PROVIDER } from '#api/constants/dashboard-auth'
import type { DashboardSessionTable } from '#api/types/types/dashboard-two-factor'

export const providersUnlinked = async (
  table: DashboardSessionTable,
  userId: string,
): Promise<void> => {
  await table.deleteMany({
    model: 'account',
    where: [
      { field: 'userId', value: userId },
      { field: 'providerId', operator: 'ne', value: DASHBOARD_CREDENTIAL_PROVIDER },
    ],
  })
}

export const otherSessionsEnded = async (
  table: DashboardSessionTable,
  userId: string,
  kept: string,
): Promise<void> => {
  await providersUnlinked(table, userId)
  await table.deleteMany({
    model: 'session',
    where: [
      { field: 'userId', value: userId },
      { field: 'token', operator: 'ne', value: kept },
    ],
  })
}
