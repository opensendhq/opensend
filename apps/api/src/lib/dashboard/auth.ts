import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '#api/constants/auth'
import {
  DASHBOARD_AUTH_ON,
  DASHBOARD_AUTH_RATE_MAX,
  DASHBOARD_AUTH_RATE_WINDOW_S,
  DASHBOARD_AUTH_SECRET_MIN,
  DASHBOARD_AUTH_SEND_RATE_MAX,
  DASHBOARD_AUTH_VERIFY_RATE_MAX,
  DASHBOARD_CLIENT_ADDRESS_HEADER,
  DASHBOARD_CODE_ATTEMPTS,
  DASHBOARD_CODE_LENGTH,
  DASHBOARD_CODE_SECONDS,
  DASHBOARD_HTTPS,
  DASHBOARD_LOCAL_HOSTS,
  DASHBOARD_LOG_SCOPE,
  DASHBOARD_MEMBER_EMAIL_FIELD,
  DASHBOARD_ORIGIN_HEADER,
  DASHBOARD_SAFE_METHODS,
  DASHBOARD_SESSION_REFRESH_SECONDS,
  DASHBOARD_SESSION_SECONDS,
} from '#api/constants/dashboard'
import {
  DASHBOARD_AUTH_CALLBACK_PREFIX,
  DASHBOARD_AUTH_CHANGE_PASSWORD_PATH,
  DASHBOARD_AUTH_MODELS,
  DASHBOARD_AUTH_OPEN_PATHS,
  DASHBOARD_AUTH_PASSWORD_PATH,
  DASHBOARD_AUTH_PASSWORD_PATHS,
  DASHBOARD_AUTH_RETURN_PATH,
  DASHBOARD_AUTH_SEND_PATH,
  DASHBOARD_AUTH_SOCIAL_PATH,
  DASHBOARD_AUTH_VERIFY_PATH,
  DASHBOARD_BAD_GATEWAY,
  DASHBOARD_BOT_CHECK_HEADER,
  DASHBOARD_CODE_ASKED,
  DASHBOARD_CODE_TYPE,
  DASHBOARD_CODE_TYPE_FIELD,
  DASHBOARD_COOKIE_HEADER,
  DASHBOARD_COOKIE_SECURE,
  DASHBOARD_COOKIE_SPLIT,
  DASHBOARD_CREDENTIAL_PROVIDER,
  DASHBOARD_ERROR_PARAM,
  DASHBOARD_FORBIDDEN,
  DASHBOARD_FOUND,
  DASHBOARD_ID_TOKEN_FIELD,
  DASHBOARD_KNOWN_NETWORK_MARK,
  DASHBOARD_KNOWN_NETWORK_MS,
  DASHBOARD_LOCATION_HEADER,
  DASHBOARD_NEW_PASSWORD_FIELD,
  DASHBOARD_ORIGIN_MESSAGE,
  DASHBOARD_PASSWORD_RATE_MAX,
  DASHBOARD_SESSION_TOKEN_SUFFIX,
  DASHBOARD_SET_COOKIE_HEADER,
  DASHBOARD_STATE_COOKIE,
  DASHBOARD_STATE_COOKIE_FLAGS,
  DASHBOARD_STATE_ERROR,
  DASHBOARD_STATE_PARAM,
  DASHBOARD_STATE_SECONDS,
  DASHBOARD_USER_SOURCE,
} from '#api/constants/dashboard-auth'
import { DASHBOARD_REVIEW_ASKED, DASHBOARD_REVIEW_PATH } from '#api/constants/dashboard-review'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_CODE_LETTER,
  DASHBOARD_CODE_SLOT,
  DASHBOARD_TWO_FACTOR_OFF_LETTER,
} from '#api/constants/dashboard-system-mail'
import {
  DASHBOARD_TWO_FACTOR_FIELDS,
  DASHBOARD_TWO_FACTOR_OPEN_PATHS,
  DASHBOARD_TWO_FACTOR_STATES,
} from '#api/constants/dashboard-two-factor'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { APP_PATHS } from '#api/constants/app-paths'
import {
  DASHBOARD_AUTH_REFUSALS,
  DASHBOARD_BOT_CHECK_OUTCOMES,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SIGN_UPS,
} from '#api/constants/dashboard-sets'
import { PRODUCT_NAME, PRODUCT_SLUG } from '#api/constants/product-config'
import { GOOGLE_PROMPT } from '#api/constants/social-auth'
import { dashboardAuthJoined, dashboardAuthSchema } from '#api/db/dashboard-auth-schema'
import { clientNetworkOf } from '#api/lib/client-network'
import { authRefusal, authRefusalBody } from '#api/lib/dashboard/auth-refusal'
import {
  codeAdmitted,
  passwordAdmitted,
  passwordTriesForgotten,
} from '#api/lib/dashboard/auth-throttle'
import { routeMissing } from '#api/lib/dashboard/errors'
import { passwordProblems } from '#api/lib/dashboard/invitation'
import {
  displayNameOf,
  enterWorkspaces,
  invitationOpen,
  joinInvitation,
} from '#api/lib/dashboard/membership'
import { otherSessionsEnded, providersUnlinked } from '#api/lib/dashboard/other-sessions'
import { serverRowOf } from '#api/lib/dashboard/server'
import { imageHostOf } from '#api/lib/dashboard/image-rows'
import { copiedPicture, ownPictureOf } from '#api/lib/dashboard/pictures'
import { dashboardReview, reviewAccountOf } from '#api/lib/dashboard/review-account'
import { signedWith } from '#api/lib/dashboard/seal'
import { sessionCookieIn, sessionHintsFor } from '#api/lib/dashboard/session-hint'
import {
  dropTwoFactor,
  membersMarked,
  twoFactorAttempt,
  twoFactorHeldOf,
  twoFactorNoticed,
  twoFactorOn,
} from '#api/lib/dashboard/two-factor'
import { dashboardTwoFactor } from '#api/lib/dashboard/two-factor-auth'
import { createLog } from '#api/lib/log'
import type {
  DashboardAuth,
  DashboardEnv,
  DashboardInstanceUserInput,
  DashboardPorts,
  DashboardSessionUser,
  DashboardSqlDatabase,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardTwoFactorDeps } from '#api/types/interfaces/dashboard-two-factor'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { memoryAdapter } from 'better-auth/adapters/memory'
import { createAuthMiddleware } from 'better-auth/api'
import { emailOTP } from 'better-auth/plugins'
import { drizzle } from 'drizzle-orm/d1'

const log = createLog(DASHBOARD_LOG_SCOPE)

const refusal = authRefusal

const originOf = (url: string | undefined): string | null => {
  if (!url) return null
  try {
    return new URL(url).origin
  } catch {
    return null
  }
}

export const dashboardAppOrigin = (env: DashboardEnv): string | null => originOf(env.APP_URL)

export const dashboardWebOrigins = (env: DashboardEnv): string[] => [
  ...new Set(
    [originOf(env.APP_URL), originOf(env.SITE_URL)].filter((origin) => origin !== null),
  ),
]

const cookieOf = (request: Request, name: string): string | null => {
  const pairs = (request.headers.get(DASHBOARD_COOKIE_HEADER) ?? '').split(DASHBOARD_COOKIE_SPLIT)
  const found = pairs.find((pair) => pair.startsWith(`${name}=`))
  return found ? found.slice(name.length + 1) : null
}

const stateIn = (started: unknown): string | null => {
  if (typeof started !== 'object' || started === null || !('url' in started)) return null
  const target = started.url
  if (typeof target !== 'string') return null
  try {
    return new URL(target).searchParams.get(DASHBOARD_STATE_PARAM)
  } catch {
    return null
  }
}

const wayOffered = (path: string | undefined, body: unknown): boolean => {
  if (typeof body !== 'object' || body === null) return true
  if (path === DASHBOARD_AUTH_SEND_PATH) {
    return Reflect.get(body, DASHBOARD_CODE_TYPE_FIELD) === DASHBOARD_CODE_TYPE
  }
  return path !== DASHBOARD_AUTH_SOCIAL_PATH || !Reflect.has(body, DASHBOARD_ID_TOKEN_FIELD)
}

const isLocal = (request: Request): boolean =>
  DASHBOARD_LOCAL_HOSTS.includes(new URL(request.url).hostname)

const databaseOf = (db: DashboardSqlDatabase | undefined) => {
  if (!db) {
    return memoryAdapter(Object.fromEntries(DASHBOARD_AUTH_MODELS.map((model) => [model, []])))
  }
  return drizzleAdapter(
    drizzle(db as unknown as Parameters<typeof drizzle>[0], { schema: dashboardAuthJoined }),
    { provider: 'sqlite', schema: dashboardAuthSchema },
  )
}

export const createDashboardAuth = (
  env: DashboardEnv,
  store: DashboardStore,
  ports: DashboardPorts,
): DashboardAuth | null => {
  const secret = env.AUTH_SECRET ?? ''
  const appOrigin = dashboardAppOrigin(env)
  const webOrigins = dashboardWebOrigins(env)
  const apiOrigin = originOf(env.API_URL)
  if (secret.length < DASHBOARD_AUTH_SECRET_MIN || !appOrigin || !apiOrigin) return null

  const secure = new URL(apiOrigin).protocol === DASHBOARD_HTTPS
  const devCodes = new Map<string, string>()
  const showsCodes = (request: Request | undefined): boolean =>
    env.AUTH_DEV_CODES === DASHBOARD_AUTH_ON &&
    !ports.mail &&
    request !== undefined &&
    isLocal(request)
  const google = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET)
  const github = Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET)
  const passwords = env.AUTH_PASSWORDS === DASHBOARD_AUTH_ON
  const review = reviewAccountOf(env)
  const closed = async (): Promise<boolean> =>
    (await serverRowOf(store, ports)).signUps === DASHBOARD_SIGN_UPS.CLOSED
  const admitting: string[] = []
  const unsent = new WeakSet<Request>()
  const twoFactor: DashboardTwoFactorDeps = { store, ports, secret }

  const invited = async (address: string): Promise<boolean> => {
    const rows = await store.findMany(
      DASHBOARD_COLLECTIONS.MEMBERS,
      DASHBOARD_MEMBER_EMAIL_FIELD,
      address,
    )
    const now = ports.now()
    return rows.some((member) => invitationOpen(member, now))
  }

  const auth = betterAuth({
    appName: PRODUCT_NAME,
    baseURL: apiOrigin,
    basePath: API_PATHS.DASHBOARD_AUTH,
    secret,
    database: databaseOf(env.DB),
    telemetry: { enabled: false },
    trustedOrigins: webOrigins,
    emailAndPassword: {
      enabled: passwords,
      disableSignUp: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
    },
    onAPIError: { errorURL: `${appOrigin}${APP_PATHS.DASHBOARD_SIGN_IN}` },
    socialProviders: {
      ...(google
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID ?? '',
              clientSecret: env.GOOGLE_CLIENT_SECRET ?? '',
              prompt: GOOGLE_PROMPT,
            },
          }
        : {}),
      ...(github
        ? {
            github: {
              clientId: env.GITHUB_CLIENT_ID ?? '',
              clientSecret: env.GITHUB_CLIENT_SECRET ?? '',
            },
          }
        : {}),
    },
    account: {
      accountLinking: { enabled: true, allowDifferentEmails: false },
      encryptOAuthTokens: true,
    },
    session: {
      expiresIn: DASHBOARD_SESSION_SECONDS,
      updateAge: DASHBOARD_SESSION_REFRESH_SECONDS,
    },
    advanced: {
      cookiePrefix: PRODUCT_SLUG,
      useSecureCookies: secure,
      disableOriginCheck: false,
      database: { joins: Boolean(env.DB) },
      ipAddress: { ipAddressHeaders: [DASHBOARD_CLIENT_ADDRESS_HEADER] },
    },
    rateLimit: {
      enabled: true,
      storage: 'database',
      window: DASHBOARD_AUTH_RATE_WINDOW_S,
      max: DASHBOARD_AUTH_RATE_MAX,
      customRules: {
        [DASHBOARD_AUTH_SEND_PATH]: {
          window: DASHBOARD_AUTH_RATE_WINDOW_S,
          max: DASHBOARD_AUTH_SEND_RATE_MAX,
        },
        [DASHBOARD_AUTH_VERIFY_PATH]: {
          window: DASHBOARD_AUTH_RATE_WINDOW_S,
          max: DASHBOARD_AUTH_VERIFY_RATE_MAX,
        },
        [DASHBOARD_AUTH_PASSWORD_PATH]: {
          window: DASHBOARD_AUTH_RATE_WINDOW_S,
          max: DASHBOARD_PASSWORD_RATE_MAX,
        },
        [DASHBOARD_AUTH_CHANGE_PASSWORD_PATH]: {
          window: DASHBOARD_AUTH_RATE_WINDOW_S,
          max: DASHBOARD_PASSWORD_RATE_MAX,
        },
        [DASHBOARD_REVIEW_PATH]: {
          window: DASHBOARD_AUTH_RATE_WINDOW_S,
          max: DASHBOARD_PASSWORD_RATE_MAX,
        },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (context) => {
        const body: unknown = context.body
        if (!wayOffered(context.path, body)) {
          throw refusal('BAD_REQUEST', DASHBOARD_AUTH_REFUSALS.WAY_NOT_OFFERED)
        }
        if (context.path === DASHBOARD_AUTH_SEND_PATH && ports.botCheck) {
          const outcome = await ports.botCheck.passes(
            context.headers?.get(DASHBOARD_BOT_CHECK_HEADER) ?? '',
            context.headers?.get(DASHBOARD_CLIENT_ADDRESS_HEADER) ?? null,
          )
          if (outcome === DASHBOARD_BOT_CHECK_OUTCOMES.REFUSED) {
            throw refusal('FORBIDDEN', DASHBOARD_AUTH_REFUSALS.BOT_CHECK_FAILED)
          }
        }
        if (context.path === DASHBOARD_AUTH_CHANGE_PASSWORD_PATH) {
          const next: unknown =
            typeof body === 'object' && body !== null
              ? Reflect.get(body, DASHBOARD_NEW_PASSWORD_FIELD)
              : null
          if (typeof next !== 'string' || passwordProblems(next).length > 0) {
            throw refusal('BAD_REQUEST', DASHBOARD_AUTH_REFUSALS.PASSWORD_WEAK)
          }
          return
        }
        if (typeof body !== 'object' || body === null || !('email' in body)) return
        if (typeof body.email !== 'string') return
        const email = body.email.trim().toLowerCase()
        const { request } = context
        const guessing =
          context.path === DASHBOARD_AUTH_PASSWORD_PATH || context.path === DASHBOARD_REVIEW_PATH
        const known = (): Promise<boolean> => networkKnown(email, request)
        if (guessing && !(await passwordAdmitted(store, ports, email, request, known))) {
          throw refusal('TOO_MANY_REQUESTS', DASHBOARD_AUTH_REFUSALS.TOO_MANY_ATTEMPTS)
        }
        if (context.path === DASHBOARD_AUTH_SEND_PATH) {
          if (email === review?.email) return DASHBOARD_REVIEW_ASKED
          if (!(await codeAllowed(email, request))) return DASHBOARD_CODE_ASKED
        }
        return { context: { ...context, body: { ...body, email } } }
      }),
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user, context) => {
            if (!user.emailVerified) {
              throw refusal('FORBIDDEN', DASHBOARD_AUTH_REFUSALS.EMAIL_UNVERIFIED)
            }
            const email = user.email.trim().toLowerCase()
            if ((await closed()) && !admitting.includes(email) && !(await invited(email))) {
              throw refusal('FORBIDDEN', DASHBOARD_AUTH_REFUSALS.SIGN_UPS_CLOSED)
            }
            const path = context?.path ?? ''
            const provided =
              path === DASHBOARD_AUTH_SOCIAL_PATH || path.startsWith(DASHBOARD_AUTH_RETURN_PATH)
            const typed = path === DASHBOARD_AUTH_VERIFY_PATH ? '' : (user.name ?? '')
            const image =
              provided && user.image ? await copiedPicture(ports, email, user.image) : null
            return { data: { ...user, email, name: displayNameOf(typed, email), image } }
          },
        },
      },
      session: {
        create: {
          before: async (session, context) => {
            if (context?.path !== DASHBOARD_AUTH_CHANGE_PASSWORD_PATH) return
            const held = context.context.session
            if (!held || held.user.id !== session.userId) return
            const stamp = twoFactorHeldOf(held, ports.now()).verifiedAt
            if (stamp === null) return
            return { data: { ...session, [DASHBOARD_TWO_FACTOR_FIELDS.VERIFIED_AT]: stamp } }
          },
          after: async (session, context) => {
            try {
              const user = await context?.context.internalAdapter.findUserById(session.userId)
              if (!user) return
              if (passwords) await networkNoted(user.id, user.email, context?.request)
              await enterWorkspaces(store, ports, {
                id: user.id,
                name: user.name,
                email: user.email,
                image: ownPictureOf(ports, user.image ?? null),
              })
            } catch (error) {
              log.error('workspaces_not_entered', { error })
            }
          },
        },
      },
    },
    plugins: [
      emailOTP({
        otpLength: DASHBOARD_CODE_LENGTH,
        expiresIn: DASHBOARD_CODE_SECONDS,
        allowedAttempts: DASHBOARD_CODE_ATTEMPTS,
        storeOTP: 'hashed',
        sendVerificationOTP: async ({ email, otp }, context) => {
          const address = email.trim().toLowerCase()
          const request = context?.request
          if (ports.mail) {
            const mailed = codeMailed(ports.mail, address, otp)
            if (await closed()) return
            if (!(await mailed) && request) unsent.add(request)
            return
          }
          if (!showsCodes(request)) return
          devCodes.set(address, otp)
          log.warn('sign_in_code_for_local_development', { email: address, code: otp })
        },
      }),
      dashboardTwoFactor(twoFactor),
      ...(review ? [dashboardReview(review, secret)] : []),
    ],
  })

  const knownUser = async (address: string): Promise<boolean> => {
    const context = await auth.$context
    return Boolean(await context.internalAdapter.findUserByEmail(address))
  }

  const networkMarkOf = async (email: string, request: Request | undefined): Promise<string> => {
    const place = [DASHBOARD_KNOWN_NETWORK_MARK, email, clientNetworkOf(request)].join('\n')
    return `${DASHBOARD_KNOWN_NETWORK_MARK}:${await signedWith(secret, place)}`
  }

  const networkKnown = async (email: string, request: Request | undefined): Promise<boolean> => {
    const context = await auth.$context
    const mark = await networkMarkOf(email, request)
    const held = await context.internalAdapter.findVerificationValue(mark)
    return held !== null && held.expiresAt.getTime() > ports.now()
  }

  const networkNoted = async (
    userId: string,
    email: string,
    request: Request | undefined,
  ): Promise<void> => {
    try {
      const { internalAdapter } = await auth.$context
      const identifier = await networkMarkOf(email, request)
      const expiresAt = new Date(ports.now() + DASHBOARD_KNOWN_NETWORK_MS)
      const held = await internalAdapter.findVerificationValue(identifier)
      if (held) await internalAdapter.updateVerificationByIdentifier(identifier, { expiresAt })
      else await internalAdapter.createVerificationValue({ identifier, value: userId, expiresAt })
    } catch (error) {
      log.error('network_not_noted', { error })
    }
  }

  const codeAllowed = async (address: string, request: Request | undefined): Promise<boolean> => {
    if (!(await codeAdmitted(store, ports, address, request))) {
      throw refusal('TOO_MANY_REQUESTS', DASHBOARD_AUTH_REFUSALS.TOO_MANY_CODES)
    }
    if (!ports.mail && !showsCodes(request)) {
      throw refusal('SERVICE_UNAVAILABLE', DASHBOARD_AUTH_REFUSALS.MAIL_OFF)
    }
    if (!(await closed())) return true
    const admitted = (await Promise.all([invited(address), knownUser(address)])).some(Boolean)
    if (!admitted) log.warn('sign_in_code_withheld', { reason: DASHBOARD_AUTH_REFUSALS.SIGN_UPS_CLOSED })
    return admitted
  }

  const codeMailed = async (
    mail: NonNullable<DashboardPorts['mail']>,
    address: string,
    code: string,
  ): Promise<boolean> => {
    try {
      const sent = await mail({
        to: address,
        ...(await systemLetterBody(DASHBOARD_CODE_LETTER, systemBrandOf(ports), {
          [DASHBOARD_CODE_SLOT]: code,
        })),
      })
      if (!sent.accepted) log.error('sign_in_code_not_sent', { detail: sent.detail })
      return sent.accepted
    } catch (error) {
      log.error('sign_in_code_not_sent', { error })
      return false
    }
  }

  const stateCookie = (value: string, seconds: number): string =>
    `${DASHBOARD_STATE_COOKIE}=${value}; Max-Age=${seconds}; Path=${API_PATHS.DASHBOARD_AUTH}; ${DASHBOARD_STATE_COOKIE_FLAGS}${secure ? DASHBOARD_COOKIE_SECURE : ''}`
  const withCookie = (response: Response, cookie: string): Response => {
    const marked = new Response(response.body, response)
    marked.headers.append(DASHBOARD_SET_COOKIE_HEADER, cookie)
    return marked
  }
  const startedHere = async (request: Request, state: string | null): Promise<boolean> => {
    const held = cookieOf(request, DASHBOARD_STATE_COOKIE)
    return Boolean(state) && Boolean(held) && held === (await ports.hash(state ?? ''))
  }

  const sessionTokenOf = async (request: Request | undefined): Promise<string> => {
    if (!request) return ''
    const found = await auth.api.getSession({
      headers: request.headers,
      query: { disableRefresh: true },
    })
    return found?.session.token ?? ''
  }

  const owesSecondStep = async (headers: Headers): Promise<boolean> => {
    const found = await auth.api.getSession({ headers, query: { disableRefresh: true } })
    if (!found) return false
    return twoFactorHeldOf(found, ports.now()).state !== DASHBOARD_TWO_FACTOR_STATES.SIGNED_IN
  }

  const hinted = async (response: Response): Promise<Response> => {
    const session = sessionCookieIn(response.headers.getSetCookie())
    if (!session) return response
    const pending =
      !session.ended &&
      (await owesSecondStep(new Headers({ [DASHBOARD_COOKIE_HEADER]: session.pair })))
    return sessionHintsFor(session, env.COOKIE_DOMAIN, pending).reduce(withCookie, response)
  }

  const secondStepOwed = async (request: Request, path: string): Promise<Response | null> => {
    if (DASHBOARD_TWO_FACTOR_OPEN_PATHS.includes(path)) return null
    if (path.startsWith(DASHBOARD_AUTH_CALLBACK_PREFIX)) return null
    const cookies = request.headers.get(DASHBOARD_COOKIE_HEADER) ?? ''
    if (!cookies.includes(DASHBOARD_SESSION_TOKEN_SUFFIX)) return null
    if (!(await owesSecondStep(request.headers))) return null
    if (path === API_PATHS.DASHBOARD_AUTH_SESSION) return Response.json(null)
    return Response.json(authRefusalBody(DASHBOARD_AUTH_REFUSALS.TWO_FACTOR_NEEDED), {
      status: DASHBOARD_FORBIDDEN,
    })
  }

  const offered = (path: string): boolean =>
    DASHBOARD_AUTH_OPEN_PATHS.includes(path) ||
    (passwords && DASHBOARD_AUTH_PASSWORD_PATHS.includes(path)) ||
    (review !== null && path === API_PATHS.DASHBOARD_AUTH_SIGN_IN_REVIEW)

  const handled = async (request: Request): Promise<Response> => {
    const url = new URL(request.url)
    const origin = request.headers.get(DASHBOARD_ORIGIN_HEADER)
    if (!DASHBOARD_SAFE_METHODS.includes(request.method) && origin && !webOrigins.includes(origin)) {
      return Response.json(
        { code: DASHBOARD_REFUSALS.ORIGIN_REFUSED, message: DASHBOARD_ORIGIN_MESSAGE },
        { status: DASHBOARD_FORBIDDEN },
      )
    }
    const owed = await secondStepOwed(request, url.pathname)
    if (owed) return owed
    if (!offered(url.pathname)) throw routeMissing()
    const returning = url.pathname.startsWith(DASHBOARD_AUTH_CALLBACK_PREFIX)
    if (returning && !(await startedHere(request, url.searchParams.get(DASHBOARD_STATE_PARAM)))) {
      const back = new URL(`${appOrigin}${APP_PATHS.DASHBOARD_SIGN_IN}`)
      back.searchParams.set(DASHBOARD_ERROR_PARAM, DASHBOARD_STATE_ERROR)
      return new Response(null, {
        status: DASHBOARD_FOUND,
        headers: {
          [DASHBOARD_LOCATION_HEADER]: back.toString(),
          [DASHBOARD_SET_COOKIE_HEADER]: stateCookie('', 0),
        },
      })
    }
    const response = await auth.handler(request)
    if (unsent.has(request)) {
      return Response.json(authRefusalBody(DASHBOARD_AUTH_REFUSALS.MAIL_FAILED), {
        status: DASHBOARD_BAD_GATEWAY,
      })
    }
    if (returning) return withCookie(response, stateCookie('', 0))
    if (url.pathname !== API_PATHS.DASHBOARD_AUTH_SOCIAL || !response.ok) return response
    const started: unknown = await response
      .clone()
      .json()
      .catch(() => null)
    const state = stateIn(started)
    return state
      ? withCookie(response, stateCookie(await ports.hash(state), DASHBOARD_STATE_SECONDS))
      : response
  }

  const pictureHeld = async (id: string, image: string | null): Promise<string | null> => {
    if (!image) return null
    const own = ownPictureOf(ports, image)
    if (own || !imageHostOf(ports)) return own
    const copy = await copiedPicture(ports, id, image)
    try {
      const context = await auth.$context
      await context.internalAdapter.updateUser(id, { image: copy })
    } catch (error) {
      log.error('picture_not_kept', { error })
    }
    return copy
  }

  return {
    options: async (request) => ({
      email: Boolean(ports.mail) || showsCodes(request),
      password: passwords,
      google,
      github,
      devCodes: showsCodes(request),
      botCheck: ports.botCheck?.siteKey ?? null,
      terms: !ports.selfHosted,
      invitedOnly: ports.selfHosted && (await closed()),
    }),
    handle: async (request) => hinted(await handled(request)),
    userOf: async (request): Promise<DashboardSessionUser | null> => {
      const found = await auth.api.getSession({ headers: request.headers })
      if (!found) return null
      const held = twoFactorHeldOf(found, ports.now())
      if (held.state !== DASHBOARD_TWO_FACTOR_STATES.SIGNED_IN) return null
      return {
        id: found.user.id,
        name: found.user.name,
        email: found.user.email,
        image: await pictureHeld(found.user.id, found.user.image ?? null),
        twoFactor: held.enabled,
        signedInAt: held.createdAt,
      }
    },
    devCodeFor: (request, email) =>
      showsCodes(request) ? (devCodes.get(email.trim().toLowerCase()) ?? null) : null,
    userCount: async () => {
      const context = await auth.$context
      return context.internalAdapter.countTotalUsers()
    },
    createUser: async (input: DashboardInstanceUserInput): Promise<DashboardSessionUser | null> => {
      const context = await auth.$context
      const email = input.email.trim().toLowerCase()
      if (await context.internalAdapter.findUserByEmail(email)) return null
      admitting.push(email)
      try {
        const made = await context.internalAdapter.createUser(
          { email, name: displayNameOf(input.name ?? '', email), emailVerified: true },
          DASHBOARD_USER_SOURCE,
        )
        await context.internalAdapter.linkAccount({
          userId: made.id,
          providerId: DASHBOARD_CREDENTIAL_PROVIDER,
          accountId: made.id,
          password: await context.password.hash(input.password),
        })
        const user: DashboardSessionUser = {
          id: made.id,
          name: made.name,
          email: made.email,
          image: ownPictureOf(ports, made.image ?? null),
        }
        const { joining } = input
        if (joining) await joinInvitation(store, ports.now(), user, joining)
        await enterWorkspaces(store, ports, user)
        return user
      } finally {
        admitting.splice(admitting.indexOf(email), 1)
      }
    },
    setPassword: async (address: string, password: string): Promise<boolean> => {
      const context = await auth.$context
      const email = address.trim().toLowerCase()
      const found = await context.internalAdapter.findUserByEmail(email, { includeAccounts: true })
      if (!found) return false
      const hash = await context.password.hash(password)
      const held = found.accounts.some(
        (account) => account.providerId === DASHBOARD_CREDENTIAL_PROVIDER,
      )
      if (held) await context.internalAdapter.updatePassword(found.user.id, hash)
      else {
        await context.internalAdapter.linkAccount({
          userId: found.user.id,
          providerId: DASHBOARD_CREDENTIAL_PROVIDER,
          accountId: found.user.id,
          password: hash,
        })
      }
      await providersUnlinked(context.adapter, found.user.id)
      await context.internalAdapter.deleteUserSessions(found.user.id)
      await passwordTriesForgotten(store, ports, email)
      return true
    },
    passwordMark: async (id: string): Promise<string> => {
      const context = await auth.$context
      const accounts = await context.internalAdapter.findAccounts(id)
      const held = accounts.find((account) => account.providerId === DASHBOARD_CREDENTIAL_PROVIDER)
      return held?.password ? ports.hash(held.password) : ''
    },
    userByEmail: async (address: string): Promise<DashboardSessionUser | null> => {
      const context = await auth.$context
      const found = await context.internalAdapter.findUserByEmail(address.trim().toLowerCase())
      if (!found) return null
      return {
        id: found.user.id,
        name: found.user.name,
        email: found.user.email,
        image: ownPictureOf(ports, found.user.image ?? null),
      }
    },
    userById: async (id: string): Promise<DashboardSessionUser | null> => {
      const context = await auth.$context
      const found = await context.internalAdapter.findUserById(id)
      if (!found) return null
      return {
        id: found.id,
        name: found.name,
        email: found.email,
        image: ownPictureOf(ports, found.image ?? null),
      }
    },
    updateUser: async (id, changes): Promise<DashboardSessionUser | null> => {
      const context = await auth.$context
      const found = await context.internalAdapter.findUserById(id)
      if (!found) return null
      await context.internalAdapter.updateUser(id, {
        ...changes,
        ...(typeof changes.image === 'string'
          ? { image: await copiedPicture(ports, id, changes.image) }
          : {}),
      })
      const saved = await context.internalAdapter.findUserById(id)
      if (!saved) return null
      return {
        id: saved.id,
        name: saved.name,
        email: saved.email,
        image: ownPictureOf(ports, saved.image ?? null),
        twoFactor: twoFactorOn(saved),
      }
    },
    resetTwoFactor: async (address: string): Promise<boolean> => {
      const context = await auth.$context
      const found = await context.internalAdapter.findUserByEmail(address.trim().toLowerCase())
      if (!found || !twoFactorOn(found.user)) return false
      await providersUnlinked(context.adapter, found.user.id)
      await context.internalAdapter.deleteUserSessions(found.user.id)
      await context.internalAdapter.updateUser(found.user.id, {
        [DASHBOARD_TWO_FACTOR_FIELDS.ENABLED]: false,
      })
      await dropTwoFactor(store, found.user.id)
      await membersMarked(twoFactor, found.user.id, false)
      await twoFactorNoticed(twoFactor, found.user.email, DASHBOARD_TWO_FACTOR_OFF_LETTER)
      return true
    },
    twoFactorCheck: async (person, code, request) =>
      (await twoFactorAttempt(twoFactor, person, code, request)).check,
    emailTaken: async (address) => {
      const context = await auth.$context
      return Boolean(await context.internalAdapter.findUserByEmail(address.trim().toLowerCase()))
    },
    changeEmail: async (id, address, request) => {
      const context = await auth.$context
      const email = address.trim().toLowerCase()
      const held = await context.internalAdapter.findUserByEmail(email)
      if (held && held.user.id !== id) return null
      const found = await context.internalAdapter.findUserById(id)
      if (!found) return null
      try {
        await context.internalAdapter.updateUser(id, { email, emailVerified: true })
      } catch {
        return null
      }
      const saved = await context.internalAdapter.findUserById(id)
      if (!saved || saved.email !== email) return null
      await otherSessionsEnded(context.adapter, id, await sessionTokenOf(request))
      return {
        id: saved.id,
        name: saved.name,
        email: saved.email,
        image: ownPictureOf(ports, saved.image ?? null),
        twoFactor: twoFactorOn(saved),
      }
    },
    removePerson: async (id) => {
      const context = await auth.$context
      const found = await context.internalAdapter.findUserById(id)
      if (!found) return false
      await context.internalAdapter.deleteUserSessions(id)
      await context.internalAdapter.deleteAccounts(id)
      await dropTwoFactor(store, id)
      if (passwords) {
        await context.adapter.deleteMany({
          model: 'verification',
          where: [{ field: 'value', value: id }],
        })
      }
      await context.internalAdapter.deleteUser(id)
      return true
    },
  }
}

let memoryAuth: DashboardAuth | null | undefined

const databaseAuths = new WeakMap<DashboardSqlDatabase, DashboardAuth | null>()

export const dashboardAuthFor = (
  env: DashboardEnv,
  store: DashboardStore,
  ports: DashboardPorts,
): DashboardAuth | null => {
  if (!env.DB) {
    if (memoryAuth === undefined) memoryAuth = createDashboardAuth(env, store, ports)
    return memoryAuth
  }
  const known = databaseAuths.get(env.DB)
  if (known !== undefined) return known
  const made = createDashboardAuth(env, store, ports)
  databaseAuths.set(env.DB, made)
  return made
}
