import {
  DASHBOARD_ACCESS_SCOPES,
  DASHBOARD_ACTIVE_STAMP_MS,
  DASHBOARD_AUTHORIZATION_HEADER,
  DASHBOARD_BEARER,
  DASHBOARD_DEMO_ON,
  DASHBOARD_DEMO_USER_ID,
  DASHBOARD_DEMO_WORKSPACE_ID,
  DASHBOARD_KEY_HASH_FIELD,
  DASHBOARD_KEY_PREFIXES,
  DASHBOARD_ROLE_SCOPES,
  DASHBOARD_UNPAID_SCOPES,
  DASHBOARD_WORKSPACE_HEADER,
} from '#api/constants/dashboard'
import { DASHBOARD_UNPAID_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_KEY_REQUESTS_BUSY } from '#api/constants/dashboard-key-requests'
import { DASHBOARD_PLAN_LOCK } from '#api/constants/dashboard-refusals'
import { DASHBOARD_TEST_KEY_SCOPES } from '#api/constants/dashboard-sandbox'
import {
  DASHBOARD_LOCKED_SCOPES,
  DASHBOARD_TWO_FACTOR_LOCK,
} from '#api/constants/dashboard-two-factor'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_MODES,
} from '#api/constants/dashboard-sets'
import { rateLimited } from '#api/lib/dashboard/errors'
import { enterWorkspaces, keyMakerOf, membershipsOf } from '#api/lib/dashboard/membership'
import { textLeftOf } from '#api/lib/dashboard/text-room'
import type {
  DashboardActor,
  DashboardApiKeyRow,
  DashboardAuth,
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

export const dashboardBearerOf = (request: Request): string | null => {
  const header = request.headers.get(DASHBOARD_AUTHORIZATION_HEADER)
  if (!header || !DASHBOARD_BEARER.test(header)) return null
  return header.replace(DASHBOARD_BEARER, '').trim()
}

const keyLives = async (
  store: DashboardStore,
  key: DashboardApiKeyRow,
  now: number,
): Promise<boolean> => {
  if (typeof key.expiresAt === 'number' && key.expiresAt <= now) return false
  return !key.personId || (await keyMakerOf(store, key.workspaceId, key.personId)) !== null
}

const keyActor = async (
  token: string,
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<DashboardActor | null> => {
  if (!DASHBOARD_KEY_PREFIXES.some((prefix) => token.startsWith(prefix))) return null
  const key = await store.find(
    DASHBOARD_COLLECTIONS.API_KEYS,
    DASHBOARD_KEY_HASH_FIELD,
    await ports.hash(token),
  )
  if (!key) return null
  const now = ports.now()
  if (!(await keyLives(store, key, now))) {
    await store.remove(DASHBOARD_COLLECTIONS.API_KEYS, key.workspaceId, key.id)
    return null
  }
  if (ports.keyRequests && !(await ports.keyRequests.allows(key.workspaceId))) {
    throw rateLimited(DASHBOARD_KEY_REQUESTS_BUSY)
  }
  const [live, workspace] = await Promise.all([
    store.adjust(DASHBOARD_COLLECTIONS.API_KEYS, key.workspaceId, key.id, {
      at: now,
      set: { lastUsedAt: now },
    }),
    store.get(DASHBOARD_COLLECTIONS.WORKSPACES, key.workspaceId, key.workspaceId),
  ])
  if (!live) return null
  return {
    kind: DASHBOARD_ACTOR_KINDS.KEY,
    workspaceId: key.workspaceId,
    userId: null,
    keyId: key.id,
    name: key.name,
    email: '',
    image: null,
    role: null,
    scopes:
      key.mode === DASHBOARD_MODES.TEST
        ? DASHBOARD_TEST_KEY_SCOPES
        : DASHBOARD_ACCESS_SCOPES[key.access],
    domainId: key.domainId,
    mode: key.mode,
    expiresAt: key.expiresAt ?? null,
    personId: key.personId ?? null,
    textLeft: textLeftOf(workspace, now),
  }
}

const sessionActor = async (
  request: Request,
  auth: DashboardAuth,
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<DashboardActor | null> => {
  const user = await auth.userOf(request)
  if (!user) return null
  const joined = await membershipsOf(store, user.id)
  const memberships = joined.length > 0 ? joined : await enterWorkspaces(store, ports, user)
  const wanted = request.headers.get(DASHBOARD_WORKSPACE_HEADER)
  const member = memberships.find((entry) => entry.workspaceId === wanted) ?? memberships[0]
  if (!member) return null
  const now = ports.now()
  const twoFactor = user.twoFactor === true
  const idle = now - (member.lastActiveAt ?? 0) > DASHBOARD_ACTIVE_STAMP_MS
  const drifted = (member.twoFactor ?? false) !== twoFactor
  if (idle || drifted) {
    await store.adjust(DASHBOARD_COLLECTIONS.MEMBERS, member.workspaceId, member.id, {
      at: now,
      set: { ...(idle ? { lastActiveAt: now } : {}), ...(drifted ? { twoFactor } : {}) },
    })
  }
  const workspace = await store.get(
    DASHBOARD_COLLECTIONS.WORKSPACES,
    member.workspaceId,
    member.workspaceId,
  )
  const locked = !twoFactor && workspace?.requireTwoFactor === true
  const unpaid = !locked && workspace?.plan.id === DASHBOARD_UNPAID_PLAN.id
  const allowed = DASHBOARD_ROLE_SCOPES[member.role]
  return {
    kind: DASHBOARD_ACTOR_KINDS.SESSION,
    workspaceId: member.workspaceId,
    userId: user.id,
    keyId: null,
    name: user.name,
    email: user.email,
    image: user.image,
    role: member.role,
    scopes: locked
      ? DASHBOARD_LOCKED_SCOPES
      : unpaid
        ? allowed.filter((scope) => DASHBOARD_UNPAID_SCOPES.includes(scope))
        : allowed,
    domainId: null,
    mode: DASHBOARD_MODES.LIVE,
    twoFactor,
    signedInAt: user.signedInAt ?? null,
    locked: locked
      ? DASHBOARD_TWO_FACTOR_LOCK
      : unpaid
        ? DASHBOARD_PLAN_LOCK
        : null,
    textLeft: textLeftOf(workspace, now),
  }
}

const demoActor = async (store: DashboardStore): Promise<DashboardActor | null> => {
  const owner = await store.get(
    DASHBOARD_COLLECTIONS.MEMBERS,
    DASHBOARD_DEMO_WORKSPACE_ID,
    DASHBOARD_DEMO_USER_ID,
  )
  if (!owner) return null
  return {
    kind: DASHBOARD_ACTOR_KINDS.DEMO,
    workspaceId: DASHBOARD_DEMO_WORKSPACE_ID,
    userId: owner.id,
    keyId: null,
    name: owner.name,
    email: owner.email,
    image: null,
    role: owner.role,
    scopes: DASHBOARD_ROLE_SCOPES[owner.role],
    domainId: null,
    mode: DASHBOARD_MODES.LIVE,
  }
}

export const dashboardDemoIsOn = (env: DashboardEnv): boolean =>
  env.DASHBOARD_DEMO === DASHBOARD_DEMO_ON

export const resolveDashboardActor = async (
  request: Request,
  env: DashboardEnv,
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth | null,
): Promise<DashboardActor | null> => {
  const bearer = dashboardBearerOf(request)
  if (bearer !== null) return keyActor(bearer, store, ports)
  const signedIn = auth ? await sessionActor(request, auth, store, ports) : null
  if (signedIn) return signedIn
  return dashboardDemoIsOn(env) ? demoActor(store) : null
}
