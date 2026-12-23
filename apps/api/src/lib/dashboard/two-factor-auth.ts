import { DASHBOARD_AUTH_SIGN_OUT_OTHERS_PATH } from '#api/constants/dashboard-auth'
import { DASHBOARD_AUTH_REFUSALS, DASHBOARD_HTTP_METHODS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_TWO_FACTOR_OFF_LETTER,
  DASHBOARD_TWO_FACTOR_ON_LETTER,
} from '#api/constants/dashboard-system-mail'
import {
  DASHBOARD_TWO_FACTOR_BACKUP_CODES_PATH,
  DASHBOARD_TWO_FACTOR_CODE_MAX,
  DASHBOARD_TWO_FACTOR_DISABLE_PATH,
  DASHBOARD_TWO_FACTOR_ENABLE_PATH,
  DASHBOARD_TWO_FACTOR_FIELDS,
  DASHBOARD_TWO_FACTOR_CHECKS,
  DASHBOARD_FRESH_SIGN_IN_MS,
  DASHBOARD_TWO_FACTOR_PATH,
  DASHBOARD_TWO_FACTOR_PLUGIN,
  DASHBOARD_TWO_FACTOR_PROGRAMS_PATH,
  DASHBOARD_TWO_FACTOR_RATE_MAX,
  DASHBOARD_TWO_FACTOR_RATE_WINDOW_S,
  DASHBOARD_TWO_FACTOR_SETUP_PATH,
  DASHBOARD_TWO_FACTOR_SIGNED_OUT,
  DASHBOARD_TWO_FACTOR_STATES,
  DASHBOARD_TWO_FACTOR_STEP_PREFIX,
  DASHBOARD_TWO_FACTOR_VERIFY_PATH,
} from '#api/constants/dashboard-two-factor'
import { authRefusal, authRefusalBody } from '#api/lib/dashboard/auth-refusal'
import { otherSessionsEnded } from '#api/lib/dashboard/other-sessions'
import { isoOrNull } from '#api/lib/dashboard/page'
import {
  confirmTwoFactor,
  dropTwoFactor,
  membersMarked,
  programsSet,
  renewBackupCodes,
  requiredBy,
  setupLive,
  startTwoFactor,
  twoFactorAttempt,
  twoFactorHeldOf,
  twoFactorMissed,
  twoFactorNoticed,
  twoFactorRowOf,
  twoFactorSlot,
  twoFactorSlotFreed,
} from '#api/lib/dashboard/two-factor'
import type {
  DashboardTwoFactorAttempt,
  DashboardTwoFactorCodes,
  DashboardTwoFactorDeps,
  DashboardTwoFactorHeld,
  DashboardTwoFactorPassed,
  DashboardTwoFactorSlot,
  DashboardTwoFactorStatus,
} from '#api/types/interfaces/dashboard-two-factor'
import type { BetterAuthPlugin, GenericEndpointContext } from 'better-auth'
import { APIError, createAuthEndpoint, getSessionFromCtx } from 'better-auth/api'
import { deleteSessionCookie, setSessionCookie } from 'better-auth/cookies'

const onIn = (body: unknown): boolean | null => {
  const on: unknown = typeof body === 'object' && body !== null ? Reflect.get(body, 'on') : null
  return typeof on === 'boolean' ? on : null
}

const codeIn = (body: unknown): string =>
  typeof body === 'object' && body !== null && 'code' in body && typeof body.code === 'string'
    ? body.code.slice(0, DASHBOARD_TWO_FACTOR_CODE_MAX)
    : ''

const answerHeadersOf = (ctx: object): Headers | undefined => {
  const headers: unknown = Reflect.get(ctx, 'responseHeaders')
  return headers instanceof Headers ? headers : undefined
}

export const dashboardTwoFactor = (deps: DashboardTwoFactorDeps) => {
  const { store, ports } = deps

  const lapsedOf = async (
    ctx: GenericEndpointContext,
    held: DashboardTwoFactorHeld,
  ): Promise<APIError> => {
    await ctx.context.internalAdapter.deleteSession(held.token)
    deleteSessionCookie(ctx)
    return new APIError(
      'UNAUTHORIZED',
      authRefusalBody(DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_EXPIRED),
      answerHeadersOf(ctx),
    )
  }

  const personOf = async (ctx: GenericEndpointContext): Promise<DashboardTwoFactorHeld> => {
    const found = await getSessionFromCtx(ctx, { disableRefresh: true })
    if (!found) throw new APIError('UNAUTHORIZED')
    const held = twoFactorHeldOf(found, ports.now())
    if (held.state === DASHBOARD_TWO_FACTOR_STATES.LAPSED) throw await lapsedOf(ctx, held)
    if (held.state === DASHBOARD_TWO_FACTOR_STATES.PENDING) {
      throw authRefusal('FORBIDDEN', DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_NEEDED)
    }
    return held
  }

  const slotOf = async (
    ctx: GenericEndpointContext,
    held: DashboardTwoFactorHeld,
  ): Promise<DashboardTwoFactorSlot> => {
    const slot = await twoFactorSlot(deps, held.userId, ctx.request)
    if (slot.admitted) return slot
    throw authRefusal('TOO_MANY_REQUESTS', DASHBOARD_AUTH_REFUSALS.TOO_MANY_ATTEMPTS)
  }

  const passedOf = async (
    ctx: GenericEndpointContext,
    held: DashboardTwoFactorHeld,
  ): Promise<DashboardTwoFactorAttempt> => {
    const person = { id: held.userId, email: held.email }
    const attempt = await twoFactorAttempt(deps, person, codeIn(ctx.body), ctx.request)
    if (attempt.check === DASHBOARD_TWO_FACTOR_CHECKS.BLOCKED) {
      throw authRefusal('TOO_MANY_REQUESTS', DASHBOARD_AUTH_REFUSALS.TOO_MANY_ATTEMPTS)
    }
    if (attempt.check === DASHBOARD_TWO_FACTOR_CHECKS.WRONG) {
      throw authRefusal('BAD_REQUEST', DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_CODE_WRONG)
    }
    return attempt
  }

  const othersSignedOut = (
    ctx: GenericEndpointContext,
    held: DashboardTwoFactorHeld,
  ): Promise<void> => otherSessionsEnded(ctx.context.adapter, held.userId, held.token)

  return {
    id: DASHBOARD_TWO_FACTOR_PLUGIN,
    schema: {
      user: {
        fields: {
          [DASHBOARD_TWO_FACTOR_FIELDS.ENABLED]: {
            type: 'boolean',
            required: false,
            defaultValue: false,
            input: false,
          },
        },
      },
      session: {
        fields: {
          [DASHBOARD_TWO_FACTOR_FIELDS.VERIFIED_AT]: {
            type: 'number',
            required: false,
            input: false,
          },
        },
      },
    },
    rateLimit: [
      {
        pathMatcher: (path) => path.startsWith(DASHBOARD_TWO_FACTOR_STEP_PREFIX),
        window: DASHBOARD_TWO_FACTOR_RATE_WINDOW_S,
        max: DASHBOARD_TWO_FACTOR_RATE_MAX,
      },
    ],
    endpoints: {
      signOutOthers: createAuthEndpoint(
        DASHBOARD_AUTH_SIGN_OUT_OTHERS_PATH,
        { method: DASHBOARD_HTTP_METHODS.POST },
        async (ctx) => {
          await othersSignedOut(ctx, await personOf(ctx))
          return ctx.json({ signedOut: true })
        },
      ),
      twoFactorStatus: createAuthEndpoint(
        DASHBOARD_TWO_FACTOR_PATH,
        { method: DASHBOARD_HTTP_METHODS.GET },
        async (ctx) => {
          const found = await getSessionFromCtx(ctx, { disableRefresh: true })
          if (!found) return ctx.json(DASHBOARD_TWO_FACTOR_SIGNED_OUT)
          const now = ports.now()
          const held = twoFactorHeldOf(found, now)
          if (held.state === DASHBOARD_TWO_FACTOR_STATES.LAPSED) {
            await ctx.context.internalAdapter.deleteSession(held.token)
            deleteSessionCookie(ctx)
            return ctx.json(DASHBOARD_TWO_FACTOR_SIGNED_OUT)
          }
          if (held.state === DASHBOARD_TWO_FACTOR_STATES.PENDING) {
            const waiting: DashboardTwoFactorStatus = {
              ...DASHBOARD_TWO_FACTOR_SIGNED_OUT,
              state: held.state,
              email: held.email,
              enabled: true,
            }
            return ctx.json(waiting)
          }
          const row = held.enabled ? await twoFactorRowOf(store, held.userId) : null
          const status: DashboardTwoFactorStatus = {
            state: held.state,
            email: held.email,
            enabled: held.enabled,
            enabledAt: isoOrNull(row?.confirmedAt ?? null),
            backupCodes: row?.backupCodes.length ?? 0,
            fresh: now - held.createdAt <= DASHBOARD_FRESH_SIGN_IN_MS,
            required: await requiredBy(store, held.userId),
            programs: row?.confirmedAt !== null && row?.programs === true,
          }
          return ctx.json(status)
        },
      ),
      twoFactorSetup: createAuthEndpoint(
        DASHBOARD_TWO_FACTOR_SETUP_PATH,
        { method: DASHBOARD_HTTP_METHODS.POST },
        async (ctx) => {
          const held = await personOf(ctx)
          if (held.enabled) throw authRefusal('CONFLICT', DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_ON)
          if (ports.now() - held.createdAt > DASHBOARD_FRESH_SIGN_IN_MS) {
            throw authRefusal('FORBIDDEN', DASHBOARD_AUTH_REFUSALS.SIGN_IN_STALE)
          }
          const made = await startTwoFactor(deps, { id: held.userId, email: held.email })
          if (!made) throw authRefusal('CONFLICT', DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_ON)
          return ctx.json(made)
        },
      ),
      twoFactorEnable: createAuthEndpoint(
        DASHBOARD_TWO_FACTOR_ENABLE_PATH,
        { method: DASHBOARD_HTTP_METHODS.POST },
        async (ctx) => {
          const held = await personOf(ctx)
          if (held.enabled) throw authRefusal('CONFLICT', DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_ON)
          if (!setupLive(await twoFactorRowOf(store, held.userId), ports.now())) {
            throw authRefusal('CONFLICT', DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_SETUP_GONE)
          }
          const slot = await slotOf(ctx, held)
          const codes = await confirmTwoFactor(deps, held.userId, codeIn(ctx.body))
          if (codes === DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_CODE_WRONG) {
            await twoFactorMissed(deps, { id: held.userId, email: held.email }, slot)
            throw authRefusal('BAD_REQUEST', codes)
          }
          await twoFactorSlotFreed(deps, held.userId, ctx.request)
          if (!Array.isArray(codes)) throw authRefusal('CONFLICT', codes)
          await ctx.context.internalAdapter.updateSession(held.token, {
            [DASHBOARD_TWO_FACTOR_FIELDS.VERIFIED_AT]: ports.now(),
          })
          await othersSignedOut(ctx, held)
          await ctx.context.internalAdapter.updateUser(held.userId, {
            [DASHBOARD_TWO_FACTOR_FIELDS.ENABLED]: true,
          })
          await membersMarked(deps, held.userId, true)
          await twoFactorNoticed(deps, held.email, DASHBOARD_TWO_FACTOR_ON_LETTER)
          const made: DashboardTwoFactorCodes = { backupCodes: codes }
          return ctx.json(made)
        },
      ),
      twoFactorVerify: createAuthEndpoint(
        DASHBOARD_TWO_FACTOR_VERIFY_PATH,
        { method: DASHBOARD_HTTP_METHODS.POST },
        async (ctx) => {
          const found = await getSessionFromCtx(ctx, { disableRefresh: true })
          if (!found) throw new APIError('UNAUTHORIZED')
          const held = twoFactorHeldOf(found, ports.now())
          if (held.state === DASHBOARD_TWO_FACTOR_STATES.LAPSED) throw await lapsedOf(ctx, held)
          if (held.state !== DASHBOARD_TWO_FACTOR_STATES.PENDING) {
            throw authRefusal('CONFLICT', DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_OFF)
          }
          const passed = await passedOf(ctx, held)
          const session = await ctx.context.internalAdapter.createSession(held.userId, false, {
            [DASHBOARD_TWO_FACTOR_FIELDS.VERIFIED_AT]: ports.now(),
          })
          if (!session) throw new APIError('INTERNAL_SERVER_ERROR')
          await ctx.context.internalAdapter.deleteSession(held.token)
          await setSessionCookie(ctx, { session, user: found.user })
          const answer: DashboardTwoFactorPassed = { backupCodes: passed.left }
          return ctx.json(answer)
        },
      ),
      twoFactorDisable: createAuthEndpoint(
        DASHBOARD_TWO_FACTOR_DISABLE_PATH,
        { method: DASHBOARD_HTTP_METHODS.POST },
        async (ctx) => {
          const held = await personOf(ctx)
          if (!held.enabled) throw authRefusal('CONFLICT', DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_OFF)
          await passedOf(ctx, held)
          await othersSignedOut(ctx, held)
          await ctx.context.internalAdapter.updateUser(held.userId, {
            [DASHBOARD_TWO_FACTOR_FIELDS.ENABLED]: false,
          })
          await dropTwoFactor(store, held.userId)
          await membersMarked(deps, held.userId, false)
          await twoFactorNoticed(deps, held.email, DASHBOARD_TWO_FACTOR_OFF_LETTER)
          return ctx.json({ enabled: false })
        },
      ),
      twoFactorPrograms: createAuthEndpoint(
        DASHBOARD_TWO_FACTOR_PROGRAMS_PATH,
        { method: DASHBOARD_HTTP_METHODS.POST },
        async (ctx) => {
          const held = await personOf(ctx)
          if (!held.enabled) throw authRefusal('CONFLICT', DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_OFF)
          const on = onIn(ctx.body)
          if (on === null) throw new APIError('BAD_REQUEST')
          await passedOf(ctx, held)
          await programsSet(deps, held.userId, on)
          return ctx.json({ programs: on })
        },
      ),
      twoFactorBackupCodes: createAuthEndpoint(
        DASHBOARD_TWO_FACTOR_BACKUP_CODES_PATH,
        { method: DASHBOARD_HTTP_METHODS.POST },
        async (ctx) => {
          const held = await personOf(ctx)
          if (!held.enabled) throw authRefusal('CONFLICT', DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_OFF)
          await passedOf(ctx, held)
          const codes = await renewBackupCodes(deps, held.userId)
          if (codes.length === 0) {
            throw authRefusal('CONFLICT', DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_OFF)
          }
          const made: DashboardTwoFactorCodes = { backupCodes: codes }
          return ctx.json(made)
        },
      ),
    },
  } satisfies BetterAuthPlugin
}
