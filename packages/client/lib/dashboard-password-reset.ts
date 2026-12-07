import { refusalOf } from '#client/lib/dashboard-auth'
import type { DashboardResetRead } from '#client/types/interfaces/dashboard-auth'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { DASHBOARD_CONTENT_TYPE_HEADER, DASHBOARD_JSON_TYPE } from '@repo/api/constants/dashboard'
import { DASHBOARD_RESET_TOKEN_PARAM } from '@repo/api/constants/dashboard-host'
import { DASHBOARD_HTTP_METHODS } from '@repo/api/constants/dashboard-sets'
import type {
  DashboardResetAsk,
  DashboardResetInput,
} from '@repo/api/types/interfaces/dashboard-host'
import { BACKEND_URL } from '@repo/ui/constants/urls'

const sent = async (method: string, body: unknown): Promise<string> => {
  const answer = await fetch(`${BACKEND_URL}${API_PATHS.DASHBOARD_SIGN_IN_PASSWORD_RESET}`, {
    method,
    credentials: 'include',
    headers: { [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_JSON_TYPE },
    body: JSON.stringify(body),
  })
  if (answer.ok) return ''
  const refused: unknown = await answer.json().catch(() => null)
  return refusalOf(refused) || String(answer.status)
}

export const resetAsked = (input: DashboardResetAsk): Promise<string> =>
  sent(DASHBOARD_HTTP_METHODS.POST, input)

export const resetCompleted = (input: DashboardResetInput): Promise<string> =>
  sent(DASHBOARD_HTTP_METHODS.PATCH, input)

export const resetRead = async (token: string): Promise<DashboardResetRead> => {
  const url = new URL(`${BACKEND_URL}${API_PATHS.DASHBOARD_SIGN_IN_PASSWORD_RESET}`)
  url.searchParams.set(DASHBOARD_RESET_TOKEN_PARAM, token)
  const answer = await fetch(url, { credentials: 'include' })
  const body: unknown = await answer.json().catch(() => null)
  if (!answer.ok) return { email: '', refusal: refusalOf(body) || String(answer.status) }
  const email =
    typeof body === 'object' && body !== null && 'email' in body && typeof body.email === 'string'
      ? body.email
      : ''
  return { email, refusal: '' }
}
