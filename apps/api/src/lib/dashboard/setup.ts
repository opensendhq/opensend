import { DASHBOARD_CODE_WINDOW_MS, DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import { DASHBOARD_PASSWORD_INPUT_MAX } from '#api/constants/dashboard-auth'
import {
  DASHBOARD_SETUP_ATTEMPTS,
  DASHBOARD_SETUP_CODE_GROUPS,
  DASHBOARD_SETUP_CODE_LENGTH,
  DASHBOARD_SETUP_CODE_MAX,
  DASHBOARD_SETUP_CODE_SPLIT,
  DASHBOARD_SETUP_CREATED,
  DASHBOARD_SETUP_EVERYONE,
  DASHBOARD_SETUP_MESSAGES,
  DASHBOARD_SETUP_NETWORK_ATTEMPTS,
  DASHBOARD_SETUP_NETWORK_THROTTLE,
  DASHBOARD_SETUP_SIGNED,
  DASHBOARD_SETUP_STATUS,
  DASHBOARD_SETUP_THROTTLE,
  dashboardSetupCodePlain,
} from '#api/constants/dashboard-host'
import {
  DASHBOARD_AUTH_REFUSALS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_MEMBER_ROLES,
} from '#api/constants/dashboard-sets'
import { emailAddress } from '#api/lib/dashboard/email-input'
import { clientNetworkOf } from '#api/lib/client-network'
import { countedWithin } from '#api/lib/dashboard/auth-throttle'
import { dashboardHostOf } from '#api/lib/dashboard/host'
import { passwordProblems } from '#api/lib/dashboard/invitation'
import { membershipsOf } from '#api/lib/dashboard/membership'
import { sameText } from '#api/lib/dashboard/seal'
import { serverOwnerNamed, serverRowOf } from '#api/lib/dashboard/server'
import type {
  DashboardAuth,
  DashboardInvitationAnswer,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardSetupState } from '#api/types/interfaces/dashboard-host'
import type { DashboardAuthRefusal } from '#api/types/types/dashboard-sets'
import { z } from 'zod'

export const setupInput = z.object({
  code: z.string().min(1).max(DASHBOARD_SETUP_CODE_MAX),
  company: z.string().trim().min(1).max(DASHBOARD_NAME_MAX),
  email: emailAddress,
  password: z.string().min(1).max(DASHBOARD_PASSWORD_INPUT_MAX),
  name: z.string().trim().max(DASHBOARD_NAME_MAX).optional(),
})

export const setupCodeOf = async (store: DashboardStore, ports: DashboardPorts): Promise<string> => {
  const given = dashboardHostOf(store).setupCode
  if (given) return given
  const signed = await ports.sign(DASHBOARD_SETUP_SIGNED)
  const groups = signed.slice(0, DASHBOARD_SETUP_CODE_LENGTH).match(DASHBOARD_SETUP_CODE_GROUPS)
  return (groups ?? []).join(DASHBOARD_SETUP_CODE_SPLIT)
}

export const setupNeeded = async (
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth | null,
): Promise<boolean> => {
  if (!ports.selfHosted || !ports.passwords || !auth) return false
  return (await serverRowOf(store, ports)).ownerUserId === null
}

export const setupState = async (
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth | null,
): Promise<DashboardSetupState> => ({ needed: await setupNeeded(store, ports, auth) })

const refusedWith = (
  code: DashboardAuthRefusal,
  problems: string[] = [],
): DashboardInvitationAnswer => ({
  status: DASHBOARD_SETUP_STATUS[code] ?? DASHBOARD_SETUP_STATUS.setup_done ?? 0,
  body: { code, message: DASHBOARD_SETUP_MESSAGES[code] ?? code, problems },
})

const admitted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  request: Request,
): Promise<boolean> => {
  const fromNetwork = await countedWithin(
    store,
    ports,
    DASHBOARD_SETUP_NETWORK_THROTTLE,
    clientNetworkOf(request),
    DASHBOARD_CODE_WINDOW_MS,
  )
  if (fromNetwork > DASHBOARD_SETUP_NETWORK_ATTEMPTS) return false
  const fromEveryone = await countedWithin(
    store,
    ports,
    DASHBOARD_SETUP_THROTTLE,
    DASHBOARD_SETUP_EVERYONE,
    DASHBOARD_CODE_WINDOW_MS,
  )
  return fromEveryone <= DASHBOARD_SETUP_ATTEMPTS
}

export const completeSetup = async (
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth | null,
  input: z.output<typeof setupInput>,
  request: Request,
): Promise<DashboardInvitationAnswer> => {
  if (!auth || !(await setupNeeded(store, ports, auth))) {
    return refusedWith(DASHBOARD_AUTH_REFUSALS.SETUP_DONE)
  }
  if (!(await admitted(store, ports, request))) {
    return refusedWith(DASHBOARD_AUTH_REFUSALS.TOO_MANY_ATTEMPTS)
  }
  const expected = dashboardSetupCodePlain(await setupCodeOf(store, ports))
  if (!expected || !sameText(expected, dashboardSetupCodePlain(input.code))) {
    return refusedWith(DASHBOARD_AUTH_REFUSALS.SETUP_CODE_WRONG)
  }
  const problems = passwordProblems(input.password)
  if (problems.length > 0) return refusedWith(DASHBOARD_AUTH_REFUSALS.PASSWORD_WEAK, problems)
  const user = await auth.createUser({
    email: input.email,
    password: input.password,
    name: input.name,
  })
  if (!user) return refusedWith(DASHBOARD_AUTH_REFUSALS.ACCOUNT_EXISTS)
  if (!(await serverOwnerNamed(store, ports, user.id, { ownerUserId: null }))) {
    return refusedWith(DASHBOARD_AUTH_REFUSALS.SETUP_DONE)
  }
  const home = (await membershipsOf(store, user.id)).find(
    (member) => member.role === DASHBOARD_MEMBER_ROLES.OWNER,
  )
  if (home) {
    await store.adjust(DASHBOARD_COLLECTIONS.WORKSPACES, home.workspaceId, home.workspaceId, {
      at: ports.now(),
      set: { name: input.company, named: true },
    })
  }
  return { status: DASHBOARD_SETUP_CREATED, body: { email: user.email } }
}
