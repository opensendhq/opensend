import { ADMIN_API_ORIGIN, ADMIN_JSON_HEADERS } from '@/constants/admin'
import { adminFetch } from '@/lib/admin-fetch'
import { AdminOutOfReach } from '@/lib/admin-out-of-reach'
import { adminRefusalOf } from '@/lib/admin-refusal'
import type { AdminAnswer, AdminSentBody } from '@/types/types/admin'
import { ADMIN_DEV_CODE_EMAIL_PARAM, ADMIN_METHODS } from '@repo/api/constants/admin'
import { ADMIN_API_PATHS } from '@repo/api/constants/admin-api-paths'
import type {
  AdminDoneBody,
  AdminSessionBody,
  AdminSignInOptions,
} from '@repo/api/types/interfaces/admin-contract'
import { m } from '@repo/messages/paraglide/messages'

const bodyOf = (response: Response): Promise<unknown> => response.json().catch(() => null)

const answerOf = async <T>(response: Response): Promise<AdminAnswer<T>> => {
  const body = await bodyOf(response)
  if (response.ok) return { body: body as T, refusal: null }
  const refusal = adminRefusalOf(body)
  if (!refusal) throw new AdminOutOfReach(m['admin.reach.unexpected'](), body)
  return { body: null, refusal }
}

const read = async <T>(path: string): Promise<AdminAnswer<T>> =>
  answerOf<T>(await adminFetch(`${ADMIN_API_ORIGIN}${path}`))

const sent = async <T>(path: string, body: AdminSentBody): Promise<AdminAnswer<T>> =>
  answerOf<T>(
    await adminFetch(`${ADMIN_API_ORIGIN}${path}`, {
      method: ADMIN_METHODS.POST,
      headers: ADMIN_JSON_HEADERS,
      body: JSON.stringify(body),
    }),
  )

export const adminSessionRead = (): Promise<AdminAnswer<AdminSessionBody>> =>
  read<AdminSessionBody>(ADMIN_API_PATHS.SESSION)

export const adminSignInOptionsRead = (): Promise<AdminAnswer<AdminSignInOptions>> =>
  read<AdminSignInOptions>(ADMIN_API_PATHS.SIGN_IN_OPTIONS)

export const adminCodeSend = (email: string): Promise<AdminAnswer<AdminDoneBody>> =>
  sent<AdminDoneBody>(ADMIN_API_PATHS.AUTH_SEND_CODE, { email })

export const adminCodeEnter = (email: string, otp: string): Promise<AdminAnswer<AdminSessionBody>> =>
  sent<AdminSessionBody>(ADMIN_API_PATHS.AUTH_SIGN_IN_CODE, { email, otp })

export const adminSignOutSend = (): Promise<AdminAnswer<AdminDoneBody>> =>
  sent<AdminDoneBody>(ADMIN_API_PATHS.AUTH_SIGN_OUT, {})

export const adminDevCodeRead = async (email: string): Promise<string | null> => {
  const url = new URL(`${ADMIN_API_ORIGIN}${ADMIN_API_PATHS.SIGN_IN_DEV_CODE}`)
  url.searchParams.set(ADMIN_DEV_CODE_EMAIL_PARAM, email)
  const body = await bodyOf(await adminFetch(url))
  const code: unknown = body !== null && typeof body === 'object' ? Reflect.get(body, 'code') : null
  return typeof code === 'string' ? code : null
}
