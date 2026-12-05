import type {
  DashboardSupportInput,
  DashboardSupportOptions,
} from '@repo/api/types/interfaces/dashboard-support'
import { DASHBOARD_CONTENT_TYPE_HEADER, DASHBOARD_JSON_TYPE } from '@repo/api/constants/dashboard'
import { DASHBOARD_HTTP_METHODS } from '@repo/api/constants/dashboard-sets'
import { botCheckHeaders } from '#client/lib/dashboard-auth'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { BACKEND_URL } from '@repo/ui/constants/urls'

export const supportOptions = async (): Promise<DashboardSupportOptions> => {
  const answer = await fetch(`${BACKEND_URL}${API_PATHS.DASHBOARD_SUPPORT}`)
  if (!answer.ok) throw new Error(`The support options answered ${answer.status}.`)
  return (await answer.json()) as DashboardSupportOptions
}

const refusalIn = (body: unknown): string => {
  if (typeof body !== 'object' || body === null || !('error' in body)) return ''
  const fault: unknown = body.error
  if (typeof fault !== 'object' || fault === null || !('code' in fault)) return ''
  return typeof fault.code === 'string' ? fault.code : ''
}

export const supportMessageRefusal = async (
  input: DashboardSupportInput,
  token: string,
): Promise<string> => {
  const answer = await fetch(`${BACKEND_URL}${API_PATHS.DASHBOARD_SUPPORT}`, {
    method: DASHBOARD_HTTP_METHODS.POST,
    headers: { [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_JSON_TYPE, ...botCheckHeaders(token) },
    body: JSON.stringify(input),
  })
  if (answer.ok) return ''
  const body: unknown = await answer.json().catch(() => null)
  return refusalIn(body) || String(answer.status)
}
