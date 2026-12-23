import {
  DASHBOARD_CODE_WINDOW_MS,
  DASHBOARD_DAY_MS,
  DASHBOARD_GLOBAL_SCOPE,
  DASHBOARD_LOG_SCOPE,
  DASHBOARD_MEMBER_USER_FIELD,
} from '#api/constants/dashboard'
import {
  DASHBOARD_AUTH_REFUSALS,
  DASHBOARD_COLLECTIONS,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_BACKUP_CODE_LETTER,
  DASHBOARD_BACKUP_CODES_LEFT_SLOT,
  DASHBOARD_TWO_FACTOR_ATTEMPTS_LETTER,
} from '#api/constants/dashboard-system-mail'
import {
  DASHBOARD_BACKUP_CODE_PURPOSE,
  DASHBOARD_TWO_FACTOR_ATTEMPTS,
  DASHBOARD_TWO_FACTOR_CHECKS,
  DASHBOARD_TWO_FACTOR_DAY_ATTEMPTS,
  DASHBOARD_TWO_FACTOR_DAY_THROTTLE,
  DASHBOARD_TWO_FACTOR_FIELDS,
  DASHBOARD_TWO_FACTOR_NETWORK_ATTEMPTS,
  DASHBOARD_TWO_FACTOR_NETWORK_THROTTLE,
  DASHBOARD_TWO_FACTOR_PENDING_MS,
  DASHBOARD_TWO_FACTOR_SETUP_MS,
  DASHBOARD_TWO_FACTOR_STATES,
  DASHBOARD_TWO_FACTOR_STEP_CLAIM,
  DASHBOARD_TWO_FACTOR_THROTTLE,
} from '#api/constants/dashboard-two-factor'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { clientNetworkOf } from '#api/lib/client-network'
import { countedWithin, refundedWithin } from '#api/lib/dashboard/auth-throttle'
import { membershipsOf } from '#api/lib/dashboard/membership'
import { sealed, signedWith, unsealed } from '#api/lib/dashboard/seal'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import {
  backupCodeOf,
  isTotpCode,
  newBackupCodes,
  shownBackupCode,
  totpSecret,
  totpStepOf,
  totpUriOf,
  typedCodeOf,
} from '#api/lib/dashboard/totp'
import { createLog } from '#api/lib/log'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardSystemLetter } from '#api/types/interfaces/dashboard-system-mail'
import type {
  DashboardTwoFactorAttempt,
  DashboardTwoFactorDeps,
  DashboardTwoFactorFound,
  DashboardTwoFactorHeld,
  DashboardTwoFactorPass,
  DashboardTwoFactorPerson,
  DashboardTwoFactorRow,
  DashboardTwoFactorSetup,
  DashboardTwoFactorSlot,
} from '#api/types/interfaces/dashboard-two-factor'
import type { DashboardAuthRefusal } from '#api/types/types/dashboard-sets'
import type { DashboardTwoFactorState } from '#api/types/types/dashboard-two-factor'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const twoFactorOn = (user: object): boolean =>
  Reflect.get(user, DASHBOARD_TWO_FACTOR_FIELDS.ENABLED) === true

const stampOf = (session: object): number | null => {
  const stamp: unknown = Reflect.get(session, DASHBOARD_TWO_FACTOR_FIELDS.VERIFIED_AT)
  return typeof stamp === 'number' && stamp > 0 ? stamp : null
}

const stateOf = (
  enabled: boolean,
  verifiedAt: number | null,
  age: number,
): DashboardTwoFactorState => {
  if (!enabled || verifiedAt !== null) return DASHBOARD_TWO_FACTOR_STATES.SIGNED_IN
  return age > DASHBOARD_TWO_FACTOR_PENDING_MS
    ? DASHBOARD_TWO_FACTOR_STATES.LAPSED
    : DASHBOARD_TWO_FACTOR_STATES.PENDING
}

export const twoFactorHeldOf = (
  found: DashboardTwoFactorFound,
  now: number,
): DashboardTwoFactorHeld => {
  const enabled = twoFactorOn(found.user)
  const verifiedAt = stampOf(found.session)
  const createdAt = new Date(found.session.createdAt).getTime()
  return {
    userId: found.user.id,
    email: found.user.email,
    token: found.session.token,
    createdAt,
    enabled,
    verifiedAt,
    state: stateOf(enabled, verifiedAt, now - createdAt),
  }
}

export const twoFactorRowOf = (
  store: DashboardStore,
  userId: string,
): Promise<DashboardTwoFactorRow | null> =>
  store.get(DASHBOARD_COLLECTIONS.TWO_FACTORS, DASHBOARD_GLOBAL_SCOPE, userId)

const networkFreed = (deps: DashboardTwoFactorDeps, request: Request | undefined): Promise<void> =>
  refundedWithin(
    deps.store,
    deps.ports,
    DASHBOARD_TWO_FACTOR_NETWORK_THROTTLE,
    clientNetworkOf(request),
    DASHBOARD_CODE_WINDOW_MS,
  )

export const twoFactorSlotFreed = async (
  deps: DashboardTwoFactorDeps,
  userId: string,
  request: Request | undefined,
): Promise<void> => {
  const { store, ports } = deps
  await networkFreed(deps, request)
  await refundedWithin(store, ports, DASHBOARD_TWO_FACTOR_DAY_THROTTLE, userId, DASHBOARD_DAY_MS)
  await refundedWithin(
    store,
    ports,
    DASHBOARD_TWO_FACTOR_THROTTLE,
    userId,
    DASHBOARD_CODE_WINDOW_MS,
  )
}

export const twoFactorSlot = async (
  deps: DashboardTwoFactorDeps,
  userId: string,
  request: Request | undefined,
  backup = false,
): Promise<DashboardTwoFactorSlot> => {
  const { store, ports } = deps
  const fromNetwork = await countedWithin(
    store,
    ports,
    DASHBOARD_TWO_FACTOR_NETWORK_THROTTLE,
    clientNetworkOf(request),
    DASHBOARD_CODE_WINDOW_MS,
  )
  if (fromNetwork > DASHBOARD_TWO_FACTOR_NETWORK_ATTEMPTS) {
    await networkFreed(deps, request)
    return { admitted: false, count: 0, today: 0 }
  }
  const today = await countedWithin(
    store,
    ports,
    DASHBOARD_TWO_FACTOR_DAY_THROTTLE,
    userId,
    DASHBOARD_DAY_MS,
  )
  const lately = await countedWithin(
    store,
    ports,
    DASHBOARD_TWO_FACTOR_THROTTLE,
    userId,
    DASHBOARD_CODE_WINDOW_MS,
  )
  const admitted =
    backup ||
    (today <= DASHBOARD_TWO_FACTOR_DAY_ATTEMPTS && lately <= DASHBOARD_TWO_FACTOR_ATTEMPTS)
  if (!admitted) await twoFactorSlotFreed(deps, userId, request)
  return { admitted, count: lately, today }
}

export const twoFactorNoticed = async (
  deps: DashboardTwoFactorDeps,
  email: string,
  letter: DashboardSystemLetter,
  values: Record<string, string> = {},
): Promise<void> => {
  const { ports } = deps
  if (!ports.mail) return
  try {
    const sent = await ports.mail({
      to: email,
      ...(await systemLetterBody(letter, systemBrandOf(ports), values)),
    })
    if (!sent.accepted) log.warn('two_factor_notice_unsent', { letter: letter.id })
  } catch (error) {
    log.error('two_factor_notice_failed', { letter: letter.id, error })
  }
}

export const twoFactorMissed = async (
  deps: DashboardTwoFactorDeps,
  person: DashboardTwoFactorPerson,
  slot: DashboardTwoFactorSlot,
): Promise<void> => {
  if (slot.today !== DASHBOARD_TWO_FACTOR_ATTEMPTS) return
  log.warn('two_factor_attempts_spent', { userId: person.id })
  await twoFactorNoticed(deps, person.email, DASHBOARD_TWO_FACTOR_ATTEMPTS_LETTER)
}

const claimed = async (
  deps: DashboardTwoFactorDeps,
  userId: string,
  what: string,
): Promise<boolean> => {
  const { store, ports } = deps
  const now = ports.now()
  const who = await ports.hash(`${DASHBOARD_TWO_FACTOR_STEP_CLAIM}:${userId}`)
  return store.insert(DASHBOARD_COLLECTIONS.THROTTLES, {
    id: `${DASHBOARD_TWO_FACTOR_STEP_CLAIM}:${who}:${what}`,
    workspaceId: DASHBOARD_GLOBAL_SCOPE,
    createdAt: now,
    updatedAt: now,
    count: 1,
  })
}

const backupHashOf = (
  deps: DashboardTwoFactorDeps,
  userId: string,
  code: string,
): Promise<string> =>
  signedWith(deps.secret, [DASHBOARD_BACKUP_CODE_PURPOSE, userId, code].join('\n'))

const backupHashesOf = async (
  deps: DashboardTwoFactorDeps,
  userId: string,
  codes: string[],
): Promise<string[]> => {
  const hashes = await Promise.all(codes.map((code) => backupHashOf(deps, userId, code)))
  return hashes.every(Boolean) ? hashes : []
}

const matchedStep = async (
  deps: DashboardTwoFactorDeps,
  row: DashboardTwoFactorRow,
  code: string,
): Promise<boolean> => {
  const secret = await unsealed(deps.secret, row.secret)
  if (!secret) return false
  const step = await totpStepOf(secret, code, deps.ports.now())
  return step !== null && (await claimed(deps, row.id, String(step)))
}

export const setupLive = (row: DashboardTwoFactorRow | null, now: number): boolean =>
  row !== null && row.confirmedAt === null && now - row.startedAt <= DASHBOARD_TWO_FACTOR_SETUP_MS

export const twoFactorConfirmed = async (
  store: DashboardStore,
  userId: string,
): Promise<boolean> => {
  const row = await twoFactorRowOf(store, userId)
  return row !== null && row.confirmedAt !== null
}

export const startTwoFactor = async (
  deps: DashboardTwoFactorDeps,
  person: DashboardTwoFactorPerson,
): Promise<DashboardTwoFactorSetup | null> => {
  if (await twoFactorConfirmed(deps.store, person.id)) return null
  const secret = totpSecret()
  const now = deps.ports.now()
  const begun = {
    secret: await sealed(deps.secret, secret),
    startedAt: now,
    confirmedAt: null,
    backupCodes: [],
    programs: false,
  }
  const kept =
    (await deps.store.amend(DASHBOARD_COLLECTIONS.TWO_FACTORS, DASHBOARD_GLOBAL_SCOPE, person.id, {
      at: now,
      when: { confirmedAt: null },
      set: begun,
    })) !== null ||
    (await deps.store.insert(DASHBOARD_COLLECTIONS.TWO_FACTORS, {
      id: person.id,
      workspaceId: DASHBOARD_GLOBAL_SCOPE,
      createdAt: now,
      updatedAt: now,
      ...begun,
    }))
  return kept ? { secret, uri: totpUriOf(secret, PRODUCT_NAME, person.email) } : null
}

export const confirmTwoFactor = async (
  deps: DashboardTwoFactorDeps,
  userId: string,
  typed: string,
): Promise<string[] | DashboardAuthRefusal> => {
  const row = await twoFactorRowOf(deps.store, userId)
  const now = deps.ports.now()
  if (!row || !setupLive(row, now)) return DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_SETUP_GONE
  if (!(await matchedStep(deps, row, typedCodeOf(typed)))) {
    return DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_CODE_WRONG
  }
  const codes = newBackupCodes()
  const hashes = await backupHashesOf(deps, userId, codes)
  if (hashes.length === 0) return DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_SETUP_GONE
  const confirmed = await deps.store.amend(
    DASHBOARD_COLLECTIONS.TWO_FACTORS,
    DASHBOARD_GLOBAL_SCOPE,
    userId,
    {
      at: now,
      when: { startedAt: row.startedAt, confirmedAt: null },
      set: { confirmedAt: now, backupCodes: hashes },
    },
  )
  return confirmed ? codes.map(shownBackupCode) : DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_SETUP_GONE
}

const backupCodesSet = (
  deps: DashboardTwoFactorDeps,
  userId: string,
  hashes: string[],
): Promise<boolean> =>
  deps.store.adjust(DASHBOARD_COLLECTIONS.TWO_FACTORS, DASHBOARD_GLOBAL_SCOPE, userId, {
    at: deps.ports.now(),
    set: { backupCodes: hashes },
  })

const backupCodesWithout = async (
  deps: DashboardTwoFactorDeps,
  row: DashboardTwoFactorRow,
  hash: string,
): Promise<string[]> => {
  const left = row.backupCodes.filter((held) => held !== hash)
  await backupCodesSet(deps, row.id, left)
  const after = await twoFactorRowOf(deps.store, row.id)
  if (!after?.backupCodes.includes(hash)) return after?.backupCodes ?? left
  const fresh = after.backupCodes.filter((held) => held !== hash)
  await backupCodesSet(deps, row.id, fresh)
  return fresh
}

const spentBackupCode = async (
  deps: DashboardTwoFactorDeps,
  row: DashboardTwoFactorRow,
  code: string,
): Promise<DashboardTwoFactorPass | null> => {
  const plain = backupCodeOf(code)
  const hash = plain ? await backupHashOf(deps, row.id, plain) : ''
  if (!hash || !row.backupCodes.includes(hash)) return null
  if (!(await claimed(deps, row.id, hash))) return null
  const left = await backupCodesWithout(deps, row, hash)
  return { backup: true, left: left.length }
}

export const passTwoFactor = async (
  deps: DashboardTwoFactorDeps,
  person: DashboardTwoFactorPerson,
  typed: string,
): Promise<DashboardTwoFactorPass | null> => {
  const row = await twoFactorRowOf(deps.store, person.id)
  if (!row || row.confirmedAt === null) return null
  const code = typedCodeOf(typed)
  if (isTotpCode(code)) {
    return (await matchedStep(deps, row, code))
      ? { backup: false, left: row.backupCodes.length }
      : null
  }
  const spent = await spentBackupCode(deps, row, code)
  if (spent) {
    await twoFactorNoticed(deps, person.email, DASHBOARD_BACKUP_CODE_LETTER, {
      [DASHBOARD_BACKUP_CODES_LEFT_SLOT]: String(spent.left),
    })
  }
  return spent
}

export const renewBackupCodes = async (
  deps: DashboardTwoFactorDeps,
  userId: string,
): Promise<string[]> => {
  const row = await twoFactorRowOf(deps.store, userId)
  if (!row || row.confirmedAt === null) return []
  const codes = newBackupCodes()
  const hashes = await backupHashesOf(deps, userId, codes)
  if (hashes.length === 0) return []
  if (!(await backupCodesSet(deps, userId, hashes))) return []
  return codes.map(shownBackupCode)
}

export const twoFactorAttempt = async (
  deps: DashboardTwoFactorDeps,
  person: DashboardTwoFactorPerson,
  code: string,
  request: Request | undefined,
): Promise<DashboardTwoFactorAttempt> => {
  const backup = !isTotpCode(typedCodeOf(code))
  const slot = await twoFactorSlot(deps, person.id, request, backup)
  if (!slot.admitted) return { check: DASHBOARD_TWO_FACTOR_CHECKS.BLOCKED, left: 0 }
  const passed = await passTwoFactor(deps, person, code)
  if (!passed) {
    await twoFactorMissed(deps, person, slot)
    return { check: DASHBOARD_TWO_FACTOR_CHECKS.WRONG, left: 0 }
  }
  await twoFactorSlotFreed(deps, person.id, request)
  return { check: DASHBOARD_TWO_FACTOR_CHECKS.PASSED, left: passed.left }
}

export const programsAsked = async (store: DashboardStore, userId: string): Promise<boolean> => {
  const row = await twoFactorRowOf(store, userId)
  return row !== null && row.confirmedAt !== null && row.programs === true
}

export const programsSet = (
  deps: DashboardTwoFactorDeps,
  userId: string,
  on: boolean,
): Promise<boolean> =>
  deps.store.adjust(DASHBOARD_COLLECTIONS.TWO_FACTORS, DASHBOARD_GLOBAL_SCOPE, userId, {
    at: deps.ports.now(),
    set: { programs: on },
  })

export const dropTwoFactor = (store: DashboardStore, userId: string): Promise<boolean> =>
  store.remove(DASHBOARD_COLLECTIONS.TWO_FACTORS, DASHBOARD_GLOBAL_SCOPE, userId)

export const membersMarked = async (
  deps: DashboardTwoFactorDeps,
  userId: string,
  on: boolean,
): Promise<void> => {
  const { store, ports } = deps
  const rows = await store.findMany(
    DASHBOARD_COLLECTIONS.MEMBERS,
    DASHBOARD_MEMBER_USER_FIELD,
    userId,
  )
  const now = ports.now()
  for (const row of rows) {
    await store.adjust(DASHBOARD_COLLECTIONS.MEMBERS, row.workspaceId, row.id, {
      at: now,
      set: { twoFactor: on },
    })
  }
}

export const requiredBy = async (store: DashboardStore, userId: string): Promise<string[]> => {
  const memberships = await membershipsOf(store, userId)
  const workspaces = await Promise.all(
    memberships.map((member) =>
      store.get(DASHBOARD_COLLECTIONS.WORKSPACES, member.workspaceId, member.workspaceId),
    ),
  )
  return workspaces.flatMap((workspace) =>
    workspace?.requireTwoFactor === true ? [workspace.name] : [],
  )
}
