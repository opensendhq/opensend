import { refusalOf } from '#client/lib/dashboard-auth'
import type { DashboardTwoFactorAnswer } from '#client/types/interfaces/dashboard-two-factor'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { DASHBOARD_CONTENT_TYPE_HEADER, DASHBOARD_JSON_TYPE } from '@repo/api/constants/dashboard'
import { DASHBOARD_SIGNED_IN_VALUE } from '@repo/api/constants/dashboard-auth'
import { DASHBOARD_HTTP_METHODS } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_TWO_FACTOR_COOKIE } from '@repo/api/constants/dashboard-two-factor'
import type {
  DashboardTwoFactorCodes,
  DashboardTwoFactorPassed,
  DashboardTwoFactorSetup,
  DashboardTwoFactorStatus,
} from '@repo/api/types/interfaces/dashboard-two-factor'
import { BACKEND_URL } from '@repo/ui/constants/urls'

const answered = async <Body>(
  path: string,
  sent: Record<string, unknown> = {},
): Promise<DashboardTwoFactorAnswer<Body>> => {
  const answer = await fetch(`${BACKEND_URL}${path}`, {
    method: DASHBOARD_HTTP_METHODS.POST,
    credentials: 'include',
    headers: { [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_JSON_TYPE },
    body: JSON.stringify(sent),
  })
  const body: unknown = await answer.json().catch(() => null)
  if (answer.ok) return { data: body as Body, refusal: '' }
  return { data: null, refusal: refusalOf(body) || String(answer.status) }
}

export const twoFactorStatus = async (): Promise<DashboardTwoFactorStatus> => {
  const answer = await fetch(`${BACKEND_URL}${API_PATHS.DASHBOARD_AUTH_TWO_FACTOR}`, {
    credentials: 'include',
  })
  if (!answer.ok) throw new Error(`The two-factor status answered ${answer.status}.`)
  return (await answer.json()) as DashboardTwoFactorStatus
}

export const twoFactorSetup = (): Promise<DashboardTwoFactorAnswer<DashboardTwoFactorSetup>> =>
  answered(API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP)

export const twoFactorEnable = (
  code: string,
): Promise<DashboardTwoFactorAnswer<DashboardTwoFactorCodes>> =>
  answered(API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code })

export const twoFactorVerify = (
  code: string,
): Promise<DashboardTwoFactorAnswer<DashboardTwoFactorPassed>> =>
  answered(API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_VERIFY, { code })

export const twoFactorDisable = (code: string): Promise<DashboardTwoFactorAnswer<unknown>> =>
  answered(API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_DISABLE, { code })

export const twoFactorBackupCodes = (
  code: string,
): Promise<DashboardTwoFactorAnswer<DashboardTwoFactorCodes>> =>
  answered(API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_BACKUP_CODES, { code })

export const twoFactorPrograms = (
  on: boolean,
  code: string,
): Promise<DashboardTwoFactorAnswer<unknown>> =>
  answered(API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_PROGRAMS, { on, code })

export const secondStepHinted = (): boolean =>
  typeof document !== 'undefined' &&
  document.cookie
    .split(';')
    .some(
      (pair) => pair.trim() === `${DASHBOARD_TWO_FACTOR_COOKIE}=${DASHBOARD_SIGNED_IN_VALUE}`,
    )
