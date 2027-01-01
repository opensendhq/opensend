import { DASHBOARD_INSTANCE_PROBLEMS } from '#api/constants/dashboard-auth'
import { DASHBOARD_SERVER_SENDINGS } from '#api/constants/dashboard-host'
import { dashboardAuthFor } from '#api/lib/dashboard/auth'
import { noteDashboardHost } from '#api/lib/dashboard/host'
import { passwordProblems } from '#api/lib/dashboard/invitation'
import { dashboardPortsFor } from '#api/lib/dashboard/ports'
import { serverOwnerNamed, serverRowOf } from '#api/lib/dashboard/server'
import { serverSendingChangeTaken } from '#api/lib/dashboard/server-sending'
import { setupCodeOf, setupNeeded } from '#api/lib/dashboard/setup'
import { dashboardStoreFor } from '#api/lib/dashboard/store'
import type {
  DashboardAuth,
  DashboardEnv,
  DashboardInstanceOutcome,
  DashboardInstanceOwnerInput,
  DashboardInstanceOwnerOutcome,
  DashboardInstanceServer,
  DashboardInstanceUserInput,
  DashboardServerRow,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardHost,
  DashboardInstanceSending,
} from '#api/types/interfaces/dashboard-host'
import type { DashboardInstanceTwoFactorOutcome } from '#api/types/interfaces/dashboard-two-factor'
import { z } from 'zod'

const authOf = (env: DashboardEnv): DashboardAuth | null => {
  const store = dashboardStoreFor(env)
  return dashboardAuthFor(env, store, dashboardPortsFor(env, store))
}

const emailProblems = (email: string): string[] =>
  z.string().email().safeParse(email.trim()).success ? [] : [DASHBOARD_INSTANCE_PROBLEMS.email(email)]

export const instanceUserCount = async (env: DashboardEnv): Promise<number> =>
  (await authOf(env)?.userCount()) ?? 0

export const createInstanceUser = async (
  env: DashboardEnv,
  input: DashboardInstanceUserInput,
): Promise<DashboardInstanceOutcome> => {
  const problems = [...emailProblems(input.email), ...passwordProblems(input.password)]
  if (problems.length > 0) return { done: false, problems }
  const auth = authOf(env)
  if (!auth) return { done: false, problems: [DASHBOARD_INSTANCE_PROBLEMS.signInOff] }
  const user = await auth.createUser(input)
  if (user) return { done: true, problems: [] }
  return { done: false, problems: [DASHBOARD_INSTANCE_PROBLEMS.taken(input.email.trim())] }
}

const notOwned = (problems: string[]): DashboardInstanceOwnerOutcome => ({
  done: false,
  problems,
  made: false,
  before: null,
})

export const instanceHasUser = async (env: DashboardEnv, email: string): Promise<boolean> =>
  Boolean(await authOf(env)?.userByEmail(email))

export const makeInstanceOwner = async (
  env: DashboardEnv,
  input: DashboardInstanceOwnerInput,
): Promise<DashboardInstanceOwnerOutcome> => {
  const auth = authOf(env)
  if (!auth) return notOwned([DASHBOARD_INSTANCE_PROBLEMS.signInOff])
  const unfit = emailProblems(input.email)
  if (unfit.length > 0) return notOwned(unfit)
  const known = await auth.userByEmail(input.email)
  if (!known && input.password === undefined) {
    return notOwned([DASHBOARD_INSTANCE_PROBLEMS.noPassword])
  }
  const weak = known ? [] : passwordProblems(input.password ?? '')
  if (weak.length > 0) return notOwned(weak)
  const user = known ?? (await auth.createUser({ email: input.email, password: input.password ?? '' }))
  if (!user) return notOwned([DASHBOARD_INSTANCE_PROBLEMS.taken(input.email.trim())])
  const store = dashboardStoreFor(env)
  const ports = dashboardPortsFor(env, store)
  const held = await serverRowOf(store, ports)
  const earlier =
    held.ownerUserId && held.ownerUserId !== user.id ? await auth.userById(held.ownerUserId) : null
  await serverOwnerNamed(store, ports, user.id)
  return { done: true, problems: [], made: !known, before: earlier?.email ?? null }
}

export const instanceOwner = async (env: DashboardEnv): Promise<string | null> => {
  const auth = authOf(env)
  if (!auth) return null
  const store = dashboardStoreFor(env)
  const held = await serverRowOf(store, dashboardPortsFor(env, store))
  if (!held.ownerUserId) return null
  return (await auth.userById(held.ownerUserId))?.email ?? null
}

export const instanceHosted = (env: DashboardEnv, host: DashboardHost): void =>
  noteDashboardHost(dashboardStoreFor(env), host)

export const instanceSetupCode = async (env: DashboardEnv): Promise<string | null> => {
  const store = dashboardStoreFor(env)
  const ports = dashboardPortsFor(env, store)
  if (!(await setupNeeded(store, ports, dashboardAuthFor(env, store, ports)))) return null
  return (await setupCodeOf(store, ports)) || null
}

const sealedKeyOf = (held: DashboardServerRow): string | null => {
  if (held.sending === DASHBOARD_SERVER_SENDINGS.PLATFORM) return held.platformKey
  if (held.sending === DASHBOARD_SERVER_SENDINGS.OPENEMAIL) return held.openEmailKey ?? null
  if (held.sending === DASHBOARD_SERVER_SENDINGS.CLOUDFLARE) return held.cloudflareToken ?? null
  if (held.sending === DASHBOARD_SERVER_SENDINGS.SES) return held.amazonSesKey ?? null
  return null
}

export const instanceSending = async (env: DashboardEnv): Promise<DashboardInstanceSending> => {
  const store = dashboardStoreFor(env)
  const ports = dashboardPortsFor(env, store)
  const held = await serverRowOf(store, ports)
  const sealed = sealedKeyOf(held)
  const key = (await ports.vault?.open(sealed)) ?? null
  return { way: held.sending, key, unread: Boolean(sealed) && key === null }
}

export const instanceSendingChangeTaken = (env: DashboardEnv): boolean =>
  serverSendingChangeTaken(dashboardStoreFor(env))

export const instanceServer = async (env: DashboardEnv): Promise<DashboardInstanceServer> => {
  const store = dashboardStoreFor(env)
  const held = await serverRowOf(store, dashboardPortsFor(env, store))
  return { saved: held.updatedAt > 0, signUps: held.signUps, limits: held.limits }
}

export const resetInstanceTwoFactor = async (
  env: DashboardEnv,
  email: string,
): Promise<DashboardInstanceTwoFactorOutcome> => {
  const auth = authOf(env)
  if (!auth) {
    return { done: false, problems: [DASHBOARD_INSTANCE_PROBLEMS.signInOff], wasOn: false }
  }
  if (!(await auth.userByEmail(email))) {
    return { done: false, problems: [DASHBOARD_INSTANCE_PROBLEMS.unknown(email.trim())], wasOn: false }
  }
  return { done: true, problems: [], wasOn: await auth.resetTwoFactor(email) }
}

export const setInstancePassword = async (
  env: DashboardEnv,
  email: string,
  password: string,
): Promise<DashboardInstanceOutcome> => {
  const problems = passwordProblems(password)
  if (problems.length > 0) return { done: false, problems }
  const auth = authOf(env)
  if (!auth) return { done: false, problems: [DASHBOARD_INSTANCE_PROBLEMS.signInOff] }
  if (await auth.setPassword(email, password)) return { done: true, problems: [] }
  return { done: false, problems: [DASHBOARD_INSTANCE_PROBLEMS.unknown(email.trim())] }
}
