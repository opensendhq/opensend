import { refusalOf } from '#client/lib/dashboard-auth'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { DASHBOARD_CONTENT_TYPE_HEADER, DASHBOARD_JSON_TYPE } from '@repo/api/constants/dashboard'
import { DASHBOARD_HTTP_METHODS } from '@repo/api/constants/dashboard-sets'
import type {
  DashboardSetupInput,
  DashboardSetupState,
} from '@repo/api/types/interfaces/dashboard-host'
import { BACKEND_URL } from '@repo/ui/constants/urls'

export const setupRead = async (): Promise<DashboardSetupState> => {
  const answer = await fetch(`${BACKEND_URL}${API_PATHS.DASHBOARD_SIGN_IN_SETUP}`, {
    credentials: 'include',
  })
  if (!answer.ok) throw new Error(`The setup of the server answered ${answer.status}.`)
  return (await answer.json()) as DashboardSetupState
}

export const setupCompleted = async (input: DashboardSetupInput): Promise<string> => {
  const answer = await fetch(`${BACKEND_URL}${API_PATHS.DASHBOARD_SIGN_IN_SETUP}`, {
    method: DASHBOARD_HTTP_METHODS.POST,
    credentials: 'include',
    headers: { [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_JSON_TYPE },
    body: JSON.stringify(input),
  })
  if (answer.ok) return ''
  const body: unknown = await answer.json().catch(() => null)
  return refusalOf(body) || String(answer.status)
}
