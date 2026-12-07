import { ADMIN_LOG_EVENTS, ADMIN_LOG_SCOPE } from '#api/constants/admin'
import {
  ADMIN_ACCESS_APPLICATION,
  ADMIN_LOCAL_HOSTNAMES,
  ADMIN_LOCAL_PROTOCOL,
} from '#api/constants/admin-access'
import { ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { verifyAdminAccessToken } from '#api/lib/admin/access-token'
import { createLog } from '#api/lib/log'
import type { AdminErrorCode } from '#api/types/types/admin-contract'

const log = createLog(ADMIN_LOG_SCOPE)

const isLoopback = (address: string | null): boolean => {
  if (!address) return false
  try {
    const { protocol, hostname } = new URL(address)
    return protocol === ADMIN_LOCAL_PROTOCOL && ADMIN_LOCAL_HOSTNAMES.includes(hostname)
  } catch {
    return false
  }
}

export const adminAccessRefusal = async (
  request: Request,
  appOrigin: string | null,
): Promise<AdminErrorCode | null> => {
  if (isLoopback(appOrigin) && isLoopback(request.url)) return null
  const token = request.headers.get(ADMIN_ACCESS_APPLICATION.TOKEN_HEADER)
  try {
    if (token && (await verifyAdminAccessToken(token))) return null
  } catch (error) {
    log.error(ADMIN_LOG_EVENTS.ACCESS_UNAVAILABLE, {
      error: error instanceof Error ? error.message : String(error),
    })
    return ADMIN_ERROR_CODES.ADMIN_ACCESS_UNAVAILABLE
  }
  log.warn(ADMIN_LOG_EVENTS.ACCESS_REFUSED, {
    method: request.method,
    path: new URL(request.url).pathname,
    token: Boolean(token),
  })
  return ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED
}
