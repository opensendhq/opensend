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
  DASHBOARD_SAFE_METHODS,
  DASHBOARD_UNPAID_SCOPES,
  DASHBOARD_WORKSPACE_HEADER,
} from '#api/constants/dashboard'
import {
  DASHBOARD_COOKIE_HEADER,
  DASHBOARD_COOKIE_SIGN_SPLIT,
  DASHBOARD_COOKIE_SPLIT,
  DASHBOARD_SESSION_TOKEN_SUFFIX,
} from '#api/constants/dashboard-auth'
import { DASHBOARD_UNPAID_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_KEY_REQUESTS_BUSY } from '#api/constants/dashboard-key-requests'
import { DASHBOARD_HOLD_LOCK, DASHBOARD_PLAN_LOCK } from '#api/constants/dashboard-refusals'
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
import { DASHBOARD_KEY_USED_STAMP_MS } from '#api/constants/dashboard-trips'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { rateLimited } from '#api/lib/dashboard/errors'
import { holdersIn } from '#api/lib/dashboard/holders'
import { enterWorkspaces, keyMakerAmong, membershipsOf } from '#api/lib/dashboard/membership'
import { sameText, signedCookieValue } from '#api/lib/dashboard/seal'
import { textLeftOf } from '#api/lib/dashboard/text-room'
import type {
  DashboardActor,
  DashboardApiKeyRow,
  DashboardAuth,
  DashboardEnv,
  DashboardMemberRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardAhead, DashboardHolder } from '#api/types/interfaces/dashboard-trips'
import type { DashboardDefer } from '#api/types/types/dashboard'

export const dashboardBearerOf = (request: Request): string | null => {
  const header = request.headers.get(DASHBOARD_AUTHORIZATION_HEADER)
  if (!header || !DASHBOARD_BEARER.test(header)) return null
  return header.replace(DASHBOARD_BEARER, '').trim()
}

const askedAhead = async (
  store: DashboardStore,
  { personId, workspaceId }: DashboardHolder,
): Promise<DashboardAhead> => {
  const [seats, workspace] = await Promise.all([
    personId ? membershipsOf(store, personId) : null,
    workspaceId ? store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId) : null,
  ])
  return { seats, workspace }
}

const workspaceAfter = async (
  store: DashboardStore,
  workspaceId: string,
  ahead: DashboardAhead | null,
): Promise<DashboardAhead['workspace']> =>
  ahead?.workspace?.id === workspaceId
    ? ahead.workspace
    : store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)

const keyLives = async (
  store: DashboardStore,
  key: DashboardApiKeyRow,
  now: number,
  seats: DashboardMemberRow[] | null,
): Promise<boolean> => {
  if (typeof key.expiresAt === 'number' && key.expiresAt <= now) return false
  if (!key.personId) return true
  return keyMakerAmong(seats ?? (await membershipsOf(store, key.personId)), key.workspaceId) !== null
}

const keyActor = async (
  token: string,
  store: DashboardStore,
  ports: DashboardPorts,
  defer: DashboardDefer | undefined,
): Promise<DashboardActor | null> => {
  if (!DASHBOARD_KEY_PREFIXES.some((prefix) => token.startsWith(prefix))) return null
  const holders = holdersIn(store)
  const hash = await ports.hash(token)
  const holder = holders.of(hash)
  const [key, ahead] = await Promise.all([
    store.find(DASHBOARD_COLLECTIONS.API_KEYS, DASHBOARD_KEY_HASH_FIELD, hash),
    holder ? askedAhead(store, holder) : null,
  ])
  if (!key) return null
  const now = ports.now()
  const personId = key.personId ?? null
  const seats = ahead && holder?.personId === personId ? ahead.seats : null
  const [lives, workspace] = await Promise.all([
    keyLives(store, key, now, seats),
    workspaceAfter(store, key.workspaceId, ahead),
  ])
  if (!lives) {
    await store.remove(DASHBOARD_COLLECTIONS.API_KEYS, key.workspaceId, key.id)
    return null
  }
  holders.note(hash, { personId, workspaceId: key.workspaceId })
  if (ports.keyRequests && !(await ports.keyRequests.allows(key.workspaceId))) {
    throw rateLimited(DASHBOARD_KEY_REQUESTS_BUSY)
  }
  if (now - (key.lastUsedAt ?? 0) >= DASHBOARD_KEY_USED_STAMP_MS) {
    await afterwards(defer, 'key_used', () =>
      store.adjust(DASHBOARD_COLLECTIONS.API_KEYS, key.workspaceId, key.id, {
        at: now,
        set: { lastUsedAt: now },
      }),
    )
  }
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

const sessionCookieOf = (request: Request): string | null => {
  const pairs = (request.headers.get(DASHBOARD_COOKIE_HEADER) ?? '').split(DASHBOARD_COOKIE_SPLIT)
  const session = pairs.find((pair) =>
    pair.slice(0, Math.max(pair.indexOf('='), 0)).endsWith(DASHBOARD_SESSION_TOKEN_SUFFIX),
  )
  return session ?? null
}

const signedByUs = async (cookie: string, ports: DashboardPorts): Promise<boolean> => {
  const value = cookie.slice(cookie.indexOf('=') + 1)
  const [token = ''] = value.split(DASHBOARD_COOKIE_SIGN_SPLIT)
  return sameText(value, signedCookieValue(token, await ports.sign(token)))
}

const workspaceAskedBy = (request: Request): string | null =>
  request.headers.get(DASHBOARD_WORKSPACE_HEADER) ??
  (DASHBOARD_SAFE_METHODS.includes(request.method)
    ? new URL(request.url).searchParams.get(DASHBOARD_WORKSPACE_HEADER)
    : null)

const sessionActor = async (
  request: Request,
  auth: DashboardAuth,
  store: DashboardStore,
  ports: DashboardPorts,
  defer: DashboardDefer | undefined,
): Promise<DashboardActor | null> => {
  const holders = holdersIn(store)
  const wanted = workspaceAskedBy(request)
  const cookie = sessionCookieOf(request)
  const mark = cookie ? await ports.hash(cookie) : null
  const holder = mark ? holders.of(mark) : null
  const known = holder !== null || (cookie && wanted ? await signedByUs(cookie, ports) : false)
  const [user, ahead] = await Promise.all([
    auth.userOf(request),
    known
      ? askedAhead(store, {
          personId: holder?.personId ?? null,
          workspaceId: wanted ?? holder?.workspaceId ?? null,
        })
      : null,
  ])
  if (!user) return null
  const seats = ahead && holder?.personId === user.id ? ahead.seats : null
  const joined = seats ?? (await membershipsOf(store, user.id))
  const memberships = joined.length > 0 ? joined : await enterWorkspaces(store, ports, user)
  const member = memberships.find((entry) => entry.workspaceId === wanted) ?? memberships[0]
  if (!member) return null
  if (mark) holders.note(mark, { personId: user.id, workspaceId: member.workspaceId })
  const now = ports.now()
  const twoFactor = user.twoFactor === true
  const idle = now - (member.lastActiveAt ?? 0) > DASHBOARD_ACTIVE_STAMP_MS
  const drifted = (member.twoFactor ?? false) !== twoFactor
  if (idle || drifted) {
    await afterwards(defer, 'member_active', () =>
      store.adjust(DASHBOARD_COLLECTIONS.MEMBERS, member.workspaceId, member.id, {
        at: now,
        set: { ...(idle ? { lastActiveAt: now } : {}), ...(drifted ? { twoFactor } : {}) },
      }),
    )
  }
  const workspace = await workspaceAfter(store, member.workspaceId, ahead)
  const locked = !twoFactor && workspace?.requireTwoFactor === true
  const unpaid = !locked && workspace?.plan.id === DASHBOARD_UNPAID_PLAN.id
  const unpaidLock = workspace?.plan.held ? DASHBOARD_HOLD_LOCK : DASHBOARD_PLAN_LOCK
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
        ? unpaidLock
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
  defer?: DashboardDefer,
): Promise<DashboardActor | null> => {
  const bearer = dashboardBearerOf(request)
  if (bearer !== null) return keyActor(bearer, store, ports, defer)
  const signedIn = auth ? await sessionActor(request, auth, store, ports, defer) : null
  if (signedIn) return signedIn
  return dashboardDemoIsOn(env) ? demoActor(store) : null
}
