import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_CODE_WINDOW_MS, DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_PASSWORD_INPUT_MAX } from '#api/constants/dashboard-auth'
import {
  DASHBOARD_RESET_ADDRESS_ASKS,
  DASHBOARD_RESET_ADDRESS_THROTTLE,
  DASHBOARD_RESET_ASKED,
  DASHBOARD_RESET_LINK_SLOT,
  DASHBOARD_RESET_MESSAGES,
  DASHBOARD_RESET_MS,
  DASHBOARD_RESET_NETWORK_ASKS,
  DASHBOARD_RESET_NETWORK_THROTTLE,
  DASHBOARD_RESET_SIGNED,
  DASHBOARD_RESET_SIGNED_JOIN,
  DASHBOARD_RESET_STATUS,
  DASHBOARD_RESET_TOKEN_MAX,
  DASHBOARD_RESET_TOKEN_PARAM,
  DASHBOARD_RESET_TOKEN_PARTS,
  DASHBOARD_RESET_TOKEN_SPLIT,
  DASHBOARD_RESET_USED,
} from '#api/constants/dashboard-host'
import { DASHBOARD_AUTH_REFUSALS, DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { DASHBOARD_PASSWORD_RESET_LETTER } from '#api/constants/dashboard-system-mail'
import { countedWithin, networkOf } from '#api/lib/dashboard/auth-throttle'
import { passwordProblems } from '#api/lib/dashboard/invitation'
import { sameText } from '#api/lib/dashboard/seal'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import type {
  DashboardAuth,
  DashboardInvitationAnswer,
  DashboardPorts,
  DashboardSessionUser,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardResetFound } from '#api/types/interfaces/dashboard-host'
import type { DashboardAuthRefusal } from '#api/types/types/dashboard-sets'
import { z } from 'zod'

export const resetAskInput = z.object({
  email: z.string().trim().toLowerCase().email(),
})

export const resetInput = z.object({
  token: z.string().min(1).max(DASHBOARD_RESET_TOKEN_MAX),
  password: z.string().min(1).max(DASHBOARD_PASSWORD_INPUT_MAX),
})

const refusedWith = (
  code: DashboardAuthRefusal,
  problems: string[] = [],
): DashboardInvitationAnswer => ({
  status: DASHBOARD_RESET_STATUS[code] ?? DASHBOARD_RESET_STATUS.reset_gone ?? 0,
  body: { code, message: DASHBOARD_RESET_MESSAGES[code] ?? code, problems },
})

const signatureOf = (ports: DashboardPorts, user: DashboardSessionUser, until: number): Promise<string> =>
  ports.sign(
    [DASHBOARD_RESET_SIGNED, user.id, user.email, String(until)].join(DASHBOARD_RESET_SIGNED_JOIN),
  )

export const resetUrlOf = async (
  ports: DashboardPorts,
  user: DashboardSessionUser,
): Promise<string | null> => {
  if (!ports.appUrl) return null
  const until = ports.now() + DASHBOARD_RESET_MS
  const signature = await signatureOf(ports, user, until)
  if (!signature) return null
  const url = new URL(`${ports.appUrl}${APP_PATHS.DASHBOARD_PASSWORD_RESET}`)
  url.searchParams.set(
    DASHBOARD_RESET_TOKEN_PARAM,
    [user.id, String(until), signature].join(DASHBOARD_RESET_TOKEN_SPLIT),
  )
  return url.toString()
}

const floorOf = async (ports: DashboardPorts, userId: string): Promise<string> =>
  `${DASHBOARD_RESET_USED}:${await ports.hash(userId)}`

const foundBy = async (
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth,
  token: string,
): Promise<DashboardResetFound | null> => {
  const parts = token.split(DASHBOARD_RESET_TOKEN_SPLIT)
  const [userId = '', expires = '', signature = ''] = parts
  const until = Number(expires)
  if (parts.length !== DASHBOARD_RESET_TOKEN_PARTS || !userId || !Number.isFinite(until)) return null
  if (ports.now() >= until) return null
  const user = await auth.userById(userId)
  if (!user) return null
  const expected = await signatureOf(ports, user, until)
  if (!expected || !sameText(expected, signature)) return null
  const mark = await floorOf(ports, user.id)
  const floor = await store.get(DASHBOARD_COLLECTIONS.THROTTLES, DASHBOARD_GLOBAL_SCOPE, mark)
  const made = until - DASHBOARD_RESET_MS
  return floor && made <= floor.updatedAt ? null : { userId: user.id, email: user.email, mark }
}

const admitted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: string,
  request: Request,
): Promise<boolean> => {
  const fromNetwork = await countedWithin(
    store,
    ports,
    DASHBOARD_RESET_NETWORK_THROTTLE,
    networkOf(request),
    DASHBOARD_CODE_WINDOW_MS,
  )
  if (fromNetwork > DASHBOARD_RESET_NETWORK_ASKS) return false
  const forAddress = await countedWithin(
    store,
    ports,
    DASHBOARD_RESET_ADDRESS_THROTTLE,
    email,
    DASHBOARD_CODE_WINDOW_MS,
  )
  return forAddress <= DASHBOARD_RESET_ADDRESS_ASKS
}

export const askPasswordReset = async (
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth | null,
  input: z.output<typeof resetAskInput>,
  request: Request,
): Promise<DashboardInvitationAnswer> => {
  if (!ports.passwords || !auth || !ports.mail) {
    return refusedWith(DASHBOARD_AUTH_REFUSALS.RESET_OFF)
  }
  if (!(await admitted(store, ports, input.email, request))) {
    return refusedWith(DASHBOARD_AUTH_REFUSALS.TOO_MANY_ATTEMPTS)
  }
  const user = await auth.userByEmail(input.email)
  const link = user ? await resetUrlOf(ports, user) : null
  if (user && link) {
    const letter = await systemLetterBody(DASHBOARD_PASSWORD_RESET_LETTER, systemBrandOf(ports), {
      [DASHBOARD_RESET_LINK_SLOT]: link,
    })
    await ports.mail({ to: user.email, ...letter })
  }
  return { status: DASHBOARD_RESET_ASKED, body: { sent: true } }
}

export const resetDetails = async (
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth | null,
  token: string,
): Promise<DashboardInvitationAnswer> => {
  if (!ports.passwords || !auth) return refusedWith(DASHBOARD_AUTH_REFUSALS.RESET_OFF)
  const found = await foundBy(store, ports, auth, token)
  if (!found) return refusedWith(DASHBOARD_AUTH_REFUSALS.RESET_GONE)
  return { status: 200, body: { email: found.email } }
}

export const completePasswordReset = async (
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth | null,
  input: z.output<typeof resetInput>,
): Promise<DashboardInvitationAnswer> => {
  if (!ports.passwords || !auth) return refusedWith(DASHBOARD_AUTH_REFUSALS.RESET_OFF)
  const found = await foundBy(store, ports, auth, input.token)
  if (!found) return refusedWith(DASHBOARD_AUTH_REFUSALS.RESET_GONE)
  const problems = passwordProblems(input.password)
  if (problems.length > 0) return refusedWith(DASHBOARD_AUTH_REFUSALS.PASSWORD_WEAK, problems)
  if (!(await auth.setPassword(found.email, input.password))) {
    return refusedWith(DASHBOARD_AUTH_REFUSALS.RESET_GONE)
  }
  const now = ports.now()
  await store.put(DASHBOARD_COLLECTIONS.THROTTLES, {
    id: found.mark,
    workspaceId: DASHBOARD_GLOBAL_SCOPE,
    createdAt: now,
    updatedAt: now,
    count: 1,
  })
  return { status: 200, body: { email: found.email } }
}
