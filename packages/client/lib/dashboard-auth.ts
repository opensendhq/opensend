import { DASHBOARD_BUILD_ORIGIN, DASHBOARD_SIGNED_IN_HINT_SECONDS } from '#client/constants/dashboard'
import type { DashboardInvitationRead } from '#client/types/interfaces/dashboard-auth'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { DASHBOARD_CONTENT_TYPE_HEADER, DASHBOARD_JSON_TYPE } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_BOT_CHECK_HEADER,
  DASHBOARD_INVITATION_TOKEN_PARAM,
  DASHBOARD_SIGNED_IN_COOKIE,
  DASHBOARD_SIGNED_IN_VALUE,
} from '@repo/api/constants/dashboard-auth'
import { DASHBOARD_REVIEW_PATH } from '@repo/api/constants/dashboard-review'
import { DASHBOARD_HTTP_METHODS } from '@repo/api/constants/dashboard-sets'
import type {
  DashboardAuthOptions,
  DashboardInvitationDetails,
  DashboardInvitationInput,
} from '@repo/api/types/interfaces/dashboard'
import { BACKEND_URL } from '@repo/ui/constants/urls'
import { emailOTPClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'

export const dashboardAuth = createAuthClient({
  baseURL: `${BACKEND_URL || DASHBOARD_BUILD_ORIGIN}${API_PATHS.DASHBOARD_AUTH}`,
  fetchOptions: { credentials: 'include' },
  plugins: [emailOTPClient()],
})

export const signInOptions = async (): Promise<DashboardAuthOptions> => {
  const answer = await fetch(`${BACKEND_URL}${API_PATHS.DASHBOARD_SIGN_IN_OPTIONS}`, {
    credentials: 'include',
  })
  if (!answer.ok) throw new Error(`The sign-in options answered ${answer.status}.`)
  return (await answer.json()) as DashboardAuthOptions
}

export const botCheckHeaders = (token: string): Record<string, string> =>
  token ? { [DASHBOARD_BOT_CHECK_HEADER]: token } : {}

export const passwordWanted = (asked: unknown): boolean =>
  typeof asked === 'object' && asked !== null && Reflect.get(asked, 'password') === true

export const reviewSignIn = async (email: string, password: string) => {
  const answer = await dashboardAuth.$fetch(DASHBOARD_REVIEW_PATH, {
    method: DASHBOARD_HTTP_METHODS.POST,
    body: { email, password },
  })
  if (!answer.error) dashboardAuth.$store.notify('$sessionSignal')
  return answer
}

export const rememberSignedInHint = (): void => {
  document.cookie = `${DASHBOARD_SIGNED_IN_COOKIE}=${DASHBOARD_SIGNED_IN_VALUE}; Path=/; Max-Age=${DASHBOARD_SIGNED_IN_HINT_SECONDS}; SameSite=Lax`
}

export const forgetSignedInHint = (): void => {
  const labels = window.location.hostname.split('.')
  const scopes = ['', ...labels.map((_, index) => `; Domain=${labels.slice(index).join('.')}`)]
  for (const scope of scopes) {
    document.cookie = `${DASHBOARD_SIGNED_IN_COOKIE}=; Path=/; Max-Age=0${scope}`
  }
}

export const localSignInCode = async (email: string): Promise<string | null> => {
  const url = new URL(`${BACKEND_URL}${API_PATHS.DASHBOARD_SIGN_IN_DEV_CODE}`)
  url.searchParams.set('email', email)
  const answer = await fetch(url, { credentials: 'include' })
  if (!answer.ok) return null
  const body: unknown = await answer.json()
  if (typeof body !== 'object' || body === null || !('code' in body)) return null
  return typeof body.code === 'string' ? body.code : null
}

export const signInProviders = async (): Promise<string[]> => {
  const { data, error } = await dashboardAuth.listAccounts()
  if (error) throw new Error(`The account list answered ${error.status}.`)
  return (data ?? []).map((account) => account.providerId)
}

export const otherSessionsSignedOut = async (): Promise<void> => {
  const answer = await fetch(`${BACKEND_URL}${API_PATHS.DASHBOARD_AUTH_SIGN_OUT_OTHERS}`, {
    method: DASHBOARD_HTTP_METHODS.POST,
    credentials: 'include',
    headers: { [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_JSON_TYPE },
    body: JSON.stringify({}),
  })
  if (!answer.ok) throw new Error(`Signing out everywhere else answered ${answer.status}.`)
}

export const refusalOf = (body: unknown): string =>
  typeof body === 'object' && body !== null && 'code' in body && typeof body.code === 'string'
    ? body.code
    : ''

export const invitationRead = async (token: string): Promise<DashboardInvitationRead> => {
  const url = new URL(`${BACKEND_URL}${API_PATHS.DASHBOARD_SIGN_IN_INVITATION}`)
  url.searchParams.set(DASHBOARD_INVITATION_TOKEN_PARAM, token)
  const answer = await fetch(url, { credentials: 'include' })
  const body: unknown = await answer.json().catch(() => null)
  if (!answer.ok) return { details: null, refusal: refusalOf(body) || String(answer.status) }
  return { details: body as DashboardInvitationDetails, refusal: '' }
}

export const invitationAccepted = async (input: DashboardInvitationInput): Promise<string> => {
  const answer = await fetch(`${BACKEND_URL}${API_PATHS.DASHBOARD_SIGN_IN_INVITATION}`, {
    method: DASHBOARD_HTTP_METHODS.POST,
    credentials: 'include',
    headers: { [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_JSON_TYPE },
    body: JSON.stringify(input),
  })
  if (answer.ok) return ''
  const body: unknown = await answer.json().catch(() => null)
  return refusalOf(body) || String(answer.status)
}
