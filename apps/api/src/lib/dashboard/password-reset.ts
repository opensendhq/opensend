import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_CODE_WINDOW_MS } from '#api/constants/dashboard'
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
} from '#api/constants/dashboard-host'
import { DASHBOARD_AUTH_REFUSALS } from '#api/constants/dashboard-sets'
import { DASHBOARD_PASSWORD_RESET_LETTER } from '#api/constants/dashboard-system-mail'
import { EMAIL_ADDRESS_MAX } from '#api/constants/email-address'
import { clientNetworkOf } from '#api/lib/client-network'
import { countedWithin } from '#api/lib/dashboard/auth-throttle'
import { passwordProblems } from '#api/lib/dashboard/invitation'
import { sameText } from '#api/lib/dashboard/seal'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import type {
  DashboardAuth,
  DashboardContext,
  DashboardInvitationAnswer,
  DashboardPorts,
  DashboardSessionUser,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardAuthRefusal } from '#api/types/types/dashboard-sets'
import { z } from 'zod'

export const resetAskInput = z.object({
  email: z.string().trim().toLowerCase().max(EMAIL_ADDRESS_MAX).email(),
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

const signatureOf = async (
  ports: DashboardPorts,
  auth: DashboardAuth,
  user: DashboardSessionUser,
  until: number,
): Promise<string> =>
  ports.sign(
    [
      DASHBOARD_RESET_SIGNED,
      user.id,
      user.email,
      await auth.passwordMark(user.id),
      String(until),
    ].join(DASHBOARD_RESET_SIGNED_JOIN),
  )

const resetUrlOf = async (
  ports: DashboardPorts,
  auth: DashboardAuth,
  user: DashboardSessionUser,
): Promise<string | null> => {
  if (!ports.appUrl) return null
  const until = ports.now() + DASHBOARD_RESET_MS
  const signature = await signatureOf(ports, auth, user, until)
  if (!signature) return null
  const url = new URL(`${ports.appUrl}${APP_PATHS.DASHBOARD_PASSWORD_RESET}`)
  url.searchParams.set(
    DASHBOARD_RESET_TOKEN_PARAM,
    [user.id, String(until), signature].join(DASHBOARD_RESET_TOKEN_SPLIT),
  )
  return url.toString()
}

const foundBy = async (
  ports: DashboardPorts,
  auth: DashboardAuth,
  token: string,
): Promise<DashboardSessionUser | null> => {
  const parts = token.split(DASHBOARD_RESET_TOKEN_SPLIT)
  const [userId = '', expires = '', signature = ''] = parts
  const until = Number(expires)
  if (parts.length !== DASHBOARD_RESET_TOKEN_PARTS || !userId || !Number.isFinite(until)) return null
  if (ports.now() >= until) return null
  const user = await auth.userById(userId)
  if (!user) return null
  const expected = await signatureOf(ports, auth, user, until)
  return expected && sameText(expected, signature) ? user : null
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
    clientNetworkOf(request),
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

const linkMailed = async (
  mail: NonNullable<DashboardPorts['mail']>,
  ports: DashboardPorts,
  auth: DashboardAuth,
  user: DashboardSessionUser,
): Promise<void> => {
  const link = await resetUrlOf(ports, auth, user)
  if (!link) return
  const letter = await systemLetterBody(DASHBOARD_PASSWORD_RESET_LETTER, systemBrandOf(ports), {
    [DASHBOARD_RESET_LINK_SLOT]: link,
  })
  await mail({ to: user.email, ...letter })
}

export const askPasswordReset = async (
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth | null,
  input: z.output<typeof resetAskInput>,
  request: Request,
  defer: DashboardContext['defer'],
): Promise<DashboardInvitationAnswer> => {
  if (!ports.passwords || !auth || !ports.mail) {
    return refusedWith(DASHBOARD_AUTH_REFUSALS.RESET_OFF)
  }
  if (!(await admitted(store, ports, input.email, request))) {
    return refusedWith(DASHBOARD_AUTH_REFUSALS.TOO_MANY_ATTEMPTS)
  }
  const { mail } = ports
  const user = await auth.userByEmail(input.email)
  const mailed = async (): Promise<void> => {
    if (user) await linkMailed(mail, ports, auth, user)
  }
  if (defer) defer(ports.sleep(0).then(mailed))
  else await mailed()
  return { status: DASHBOARD_RESET_ASKED, body: { sent: true } }
}

export const resetDetails = async (
  ports: DashboardPorts,
  auth: DashboardAuth | null,
  token: string,
): Promise<DashboardInvitationAnswer> => {
  if (!ports.passwords || !auth) return refusedWith(DASHBOARD_AUTH_REFUSALS.RESET_OFF)
  const found = await foundBy(ports, auth, token)
  if (!found) return refusedWith(DASHBOARD_AUTH_REFUSALS.RESET_GONE)
  return { status: 200, body: { email: found.email } }
}

export const completePasswordReset = async (
  ports: DashboardPorts,
  auth: DashboardAuth | null,
  input: z.output<typeof resetInput>,
): Promise<DashboardInvitationAnswer> => {
  if (!ports.passwords || !auth) return refusedWith(DASHBOARD_AUTH_REFUSALS.RESET_OFF)
  const found = await foundBy(ports, auth, input.token)
  if (!found) return refusedWith(DASHBOARD_AUTH_REFUSALS.RESET_GONE)
  const problems = passwordProblems(input.password)
  if (problems.length > 0) return refusedWith(DASHBOARD_AUTH_REFUSALS.PASSWORD_WEAK, problems)
  if (!(await auth.setPassword(found.email, input.password))) {
    return refusedWith(DASHBOARD_AUTH_REFUSALS.RESET_GONE)
  }
  return { status: 200, body: { email: found.email } }
}
