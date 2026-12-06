import type { DashboardOauthSent } from '#client/types/interfaces/dashboard-oauth'
import { API_PATHS } from '@repo/api/constants/api-paths'
import {
  DASHBOARD_CONTENT_TYPE_HEADER,
  DASHBOARD_JSON_TYPE,
  DASHBOARD_WORKSPACE_HEADER,
} from '@repo/api/constants/dashboard'
import { DASHBOARD_OAUTH_PARAMS } from '@repo/api/constants/dashboard-oauth'
import { DASHBOARD_HTTP_METHODS } from '@repo/api/constants/dashboard-sets'
import type {
  DashboardOauthDecision,
  DashboardOauthRequestView,
} from '@repo/api/types/interfaces/dashboard-oauth'
import { BACKEND_URL } from '@repo/ui/constants/urls'

export const oauthRequestRead = async (
  request: string,
): Promise<DashboardOauthRequestView | null> => {
  const url = new URL(`${BACKEND_URL}${API_PATHS.DASHBOARD_OAUTH_REQUEST}`)
  url.searchParams.set(DASHBOARD_OAUTH_PARAMS.REQUEST, request)
  const answer = await fetch(url, { credentials: 'include' })
  if (!answer.ok) return null
  return (await answer.json()) as DashboardOauthRequestView
}

export const oauthDecided = async (decision: DashboardOauthDecision): Promise<DashboardOauthSent> => {
  const answer = await fetch(`${BACKEND_URL}${API_PATHS.DASHBOARD_OAUTH_DECISION}`, {
    method: DASHBOARD_HTTP_METHODS.POST,
    credentials: 'include',
    headers: {
      [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_JSON_TYPE,
      [DASHBOARD_WORKSPACE_HEADER]: decision.workspaceId,
    },
    body: JSON.stringify(decision),
  })
  const body: unknown = await answer.json().catch(() => null)
  const redirect =
    typeof body === 'object' && body !== null && 'redirect' in body && typeof body.redirect === 'string'
      ? body.redirect
      : null
  return { status: answer.status, redirect }
}
