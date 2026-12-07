import { ADMIN_API_ORIGIN } from '@/constants/admin'
import {
  ADMIN_ACCESS_LEAVE_WAIT_MS,
  ADMIN_ACCESS_TRY_GAP_MS,
  ADMIN_ACCESS_TRY_KEY,
} from '@/constants/admin-fetch'
import { AdminOutOfReach } from '@/lib/admin-out-of-reach'
import { adminRefusalOf } from '@/lib/admin-refusal'
import { ADMIN_API_PATHS } from '@repo/api/constants/admin-api-paths'
import { ADMIN_ACCESS } from '@repo/api/constants/admin-contract'
import { m } from '@repo/messages/paraglide/messages'

let leavingUntil = 0

const workerRefusalOf = async (response: Response): Promise<AdminOutOfReach> => {
  const body: unknown = await response.json().catch(() => null)
  return new AdminOutOfReach(adminRefusalOf(body)?.text ?? m['admin.reach.refused'](), body)
}

const accessReturnUrl = (): string => {
  const url = new URL(`${ADMIN_API_ORIGIN}${ADMIN_API_PATHS.ACCESS_RETURN}`)
  const { pathname, search, hash } = window.location
  url.searchParams.set(ADMIN_ACCESS.RETURN_PARAM, pathname + search + hash)
  return url.toString()
}

const recordTry = (now: number): boolean => {
  try {
    const storage = window.sessionStorage
    if (!storage) return false
    const last = Number(storage.getItem(ADMIN_ACCESS_TRY_KEY))
    if (last <= now && now - last < ADMIN_ACCESS_TRY_GAP_MS) return false
    storage.setItem(ADMIN_ACCESS_TRY_KEY, String(now))
    return true
  } catch {
    return false
  }
}

const failAt = (until: number): Promise<never> =>
  new Promise((_, reject) => {
    setTimeout(
      () => reject(new AdminOutOfReach(m['admin.reach.signInAgain']())),
      Math.max(0, until - Date.now()),
    )
  })

const leaveForAccess = (): Promise<never> => {
  const now = Date.now()
  if (now < leavingUntil) return failAt(leavingUntil)
  if (!recordTry(now)) return Promise.reject(new AdminOutOfReach(m['admin.reach.signInAgain']()))
  leavingUntil = now + ADMIN_ACCESS_LEAVE_WAIT_MS
  window.location.assign(accessReturnUrl())
  return failAt(leavingUntil)
}

const reached = (input: RequestInfo | URL, init: RequestInit): Promise<Response> =>
  fetch(input, init).catch((error: unknown) => {
    throw new AdminOutOfReach(m['admin.reach.unexpected'](), error)
  })

export const adminFetch = async (
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> => {
  const headers = new Headers(init.headers)
  headers.set(ADMIN_ACCESS.REQUESTED_WITH_HEADER, ADMIN_ACCESS.REQUESTED_WITH_VALUE)
  const response = await reached(input, { ...init, headers, credentials: 'include' })
  const mark = response.headers.get(ADMIN_ACCESS.MARK_HEADER)
  if (mark === ADMIN_ACCESS.REFUSED_VALUE) throw await workerRefusalOf(response)
  if (mark === ADMIN_ACCESS.PASSED_VALUE) return response
  if (response.status === ADMIN_ACCESS.SIGN_IN_STATUS) return leaveForAccess()
  throw new AdminOutOfReach(m['admin.reach.unexpected']())
}
