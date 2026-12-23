import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_HTTP_METHODS } from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import type { TestingCall } from '#api/types/types/testing'

export const joinedInvitations = async (call: TestingCall): Promise<number[]> => {
  const waiting = await call(DASHBOARD_HTTP_METHODS.GET, API_PATHS.DASHBOARD_ACCOUNT_INVITATIONS)
  const statuses: number[] = []
  for (const { id } of waiting.body.invitations) {
    const path = fillPath(API_PATHS.DASHBOARD_ACCOUNT_INVITATION_JOIN, { id })
    statuses.push((await call(DASHBOARD_HTTP_METHODS.POST, path)).status)
  }
  return statuses
}
