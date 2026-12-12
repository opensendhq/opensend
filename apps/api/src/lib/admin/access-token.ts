import { ADMIN_LOG_EVENTS, ADMIN_LOG_SCOPE } from '#api/constants/admin'
import {
  ADMIN_ACCESS_APPLICATION,
  ADMIN_ACCESS_VERIFY_OPTIONS,
} from '#api/constants/admin-access'
import { adminAccessKeys } from '#api/lib/admin/access-keys'
import { createLog } from '#api/lib/log'
import type { AdminAccessClaims } from '#api/types/interfaces/admin-access'
import { createLocalJWKSet, decodeProtectedHeader, errors, jwtVerify } from 'jose'

const log = createLog(ADMIN_LOG_SCOPE)

const isRefusal = (error: unknown): error is errors.JOSEError =>
  error instanceof errors.JOSEError && !(error instanceof errors.JWKSInvalid)

const namesAKey = (token: string): boolean => {
  try {
    const { alg, kid } = decodeProtectedHeader(token)
    return (
      typeof kid === 'string' &&
      kid !== '' &&
      ADMIN_ACCESS_APPLICATION.ALGORITHMS.includes(alg ?? '')
    )
  } catch {
    return false
  }
}

const namesAPerson = (payload: AdminAccessClaims): boolean =>
  typeof payload.email === 'string' &&
  payload.email.trim() !== '' &&
  payload.common_name === undefined

export const verifyAdminAccessToken = async (token: string): Promise<boolean> => {
  if (!namesAKey(token)) return false
  const keys = createLocalJWKSet(await adminAccessKeys())
  try {
    const { payload } = await jwtVerify<AdminAccessClaims>(
      token,
      keys,
      ADMIN_ACCESS_VERIFY_OPTIONS,
    ).catch(async (error: unknown) => {
      if (!(error instanceof errors.JWKSNoMatchingKey)) throw error
      const refreshed = createLocalJWKSet(await adminAccessKeys(true))
      return jwtVerify<AdminAccessClaims>(token, refreshed, ADMIN_ACCESS_VERIFY_OPTIONS)
    })
    if (payload.type !== ADMIN_ACCESS_APPLICATION.TOKEN_TYPE) {
      log.warn(ADMIN_LOG_EVENTS.ACCESS_REFUSED, { type: String(payload.type) })
      return false
    }
    if (namesAPerson(payload)) return true
    log.warn(ADMIN_LOG_EVENTS.ACCESS_REFUSED, { type: String(payload.type), person: false })
    return false
  } catch (error) {
    if (!isRefusal(error)) throw error
    log.warn(ADMIN_LOG_EVENTS.ACCESS_REFUSED, { code: error.code })
    return false
  }
}
