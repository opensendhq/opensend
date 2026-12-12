import { EMAIL_ADDRESS_SHAPE } from '#api/constants/email-address'
import {
  ADMIN_AUTH_BODY_MAX_BYTES,
  ADMIN_AUTH_FIELD_MAX,
  ADMIN_AUTH_FIELDS,
  ADMIN_AUTH_SEND_PATH,
  ADMIN_AUTH_VERIFY_PATH,
  ADMIN_CODE_IDENTIFIER_PREFIX,
  ADMIN_CODE_MODEL,
  ADMIN_CODE_TYPE,
  ADMIN_COOKIE_ATTRIBUTES,
  ADMIN_COOKIE_PREFIX,
  ADMIN_EMAIL_AT,
  ADMIN_ERROR_DETAILS,
  ADMIN_FORWARD_HEADER,
  ADMIN_LOG_EVENTS,
  ADMIN_LOG_SCOPE,
  ADMIN_METHODS,
  ADMIN_NOT_ADMIN_SIGNAL,
  ADMIN_RATE_LIMITED_STATUS,
  ADMIN_ROW_ID_FIELD,
  ADMIN_SERVER_ERROR_STATUS,
  ADMIN_SESSION_REFRESH_SECONDS,
  ADMIN_SESSION_SECONDS,
} from '#api/constants/admin'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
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
  DASHBOARD_CONTENT_LENGTH_HEADER,
  DASHBOARD_CONTENT_TYPE_HEADER,
  DASHBOARD_HTTPS,
  DASHBOARD_JSON_TYPE,
  DASHBOARD_LOCAL_HOSTS,
} from '#api/constants/dashboard'
import { DASHBOARD_CODE_LETTER, DASHBOARD_CODE_SLOT } from '#api/constants/dashboard-system-mail'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { valuesOf } from '#api/constants/sets'
import { adminAuthSchema, adminAuthVerifications } from '#api/db/admin-auth-schema'
import { isAdminAccount } from '#api/lib/admin/accounts'
import {
  adminAnswerWait,
  adminCodeAdmitted,
  adminGuessAdmitted,
} from '#api/lib/admin/auth-throttle'
import { adminApiOrigin, adminAppOrigin } from '#api/lib/admin/config'
import { adminEmailOf } from '#api/lib/admin/emails'
import { adminPortsFor } from '#api/lib/admin/mail'
import { adminNetworkOf } from '#api/lib/admin/network'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { createLog } from '#api/lib/log'
import type {
  AdminAuth,
  AdminAuthAnswer,
  AdminCodeMade,
  AdminEnv,
  AdminPorts,
  AdminSessionUser,
} from '#api/types/interfaces/admin'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'
import type { AdminAuthFieldValues, AdminMail } from '#api/types/types/admin'
import type { AdminErrorCode } from '#api/types/types/admin-contract'
import { betterAuth, type Adapter, type BetterAuthOptions } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { APIError } from 'better-auth/api'
import { createAuthMiddleware, emailOTP } from 'better-auth/plugins'
import { and, desc, eq, notInArray, type SQL } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'

const log = createLog(ADMIN_LOG_SCOPE)

const settings = new WeakMap<AdminAuth, BetterAuthOptions>()

export const adminAuthSettings = (auth: AdminAuth): BetterAuthOptions | null =>
  settings.get(auth) ?? null

const refusal = (
  status: ConstructorParameters<typeof APIError>[0],
  code: AdminErrorCode,
): APIError => new APIError(status, { message: ADMIN_ERROR_DETAILS[code].message, code })

const isLocal = (request: Request): boolean =>
  DASHBOARD_LOCAL_HOSTS.includes(new URL(request.url).hostname)

const nameOf = (name: string | undefined, email: string): string =>
  name?.trim() || email.split(ADMIN_EMAIL_AT)[0] || email

const done = (cookies: string[] = []): AdminAuthAnswer => ({ refusal: null, cookies })

const refused = (code: AdminErrorCode): AdminAuthAnswer => ({ refusal: code, cookies: [] })

const afterAnswer = (work: () => Promise<void>): Promise<void> =>
  new Promise<void>((resolve) => setTimeout(resolve)).then(work)

const ofAddress = (email: string): SQL =>
  eq(adminAuthVerifications.identifier, `${ADMIN_CODE_IDENTIFIER_PREFIX}${email}`)

const cappedText = async (request: Request): Promise<string | null> => {
  const reader = request.body?.getReader()
  if (!reader) return null
  const decoder = new TextDecoder()
  let text = ''
  let size = 0
  let part = await reader.read()
  while (!part.done) {
    size += part.value.byteLength
    if (size > ADMIN_AUTH_BODY_MAX_BYTES) {
      await reader.cancel()
      return null
    }
    text += decoder.decode(part.value, { stream: true })
    part = await reader.read()
  }
  return text + decoder.decode()
}

const fieldsOf = async (
  request: Request,
  names: string[],
): Promise<AdminAuthFieldValues | null> => {
  const type = request.headers.get(DASHBOARD_CONTENT_TYPE_HEADER)?.toLowerCase() ?? ''
  if (!type.startsWith(DASHBOARD_JSON_TYPE)) return null
  const raw = await cappedText(request)
  if (!raw) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
  const fields: AdminAuthFieldValues = {}
  for (const name of names) {
    const value: unknown = Reflect.get(parsed, name)
    if (typeof value !== 'string' || !value || value.length > ADMIN_AUTH_FIELD_MAX) return null
    fields[name] = value
  }
  return fields
}

const forwarded = (
  request: Request,
  address: string,
  body: AdminAuthFieldValues,
  slot: string = '',
): Request => {
  const headers = new Headers(request.headers)
  headers.set(DASHBOARD_CONTENT_TYPE_HEADER, DASHBOARD_JSON_TYPE)
  headers.delete(DASHBOARD_CONTENT_LENGTH_HEADER)
  headers.delete(ADMIN_FORWARD_HEADER)
  if (slot) headers.set(ADMIN_FORWARD_HEADER, slot)
  return new Request(address, {
    method: ADMIN_METHODS.POST,
    headers,
    body: JSON.stringify(body),
  })
}

const read = async (response: Response): Promise<unknown> =>
  response
    .clone()
    .json()
    .catch(() => null)

const codeIn = (body: unknown): string =>
  typeof body === 'object' && body !== null && 'code' in body && typeof body.code === 'string'
    ? body.code
    : ''

const emailIn = (body: unknown): string =>
  typeof body === 'object' && body !== null && 'email' in body && typeof body.email === 'string'
    ? adminEmailOf(body.email)
    : ''

const sessionUserIn = (body: unknown): AdminSessionUser | null => {
  const user: unknown = typeof body === 'object' && body !== null ? Reflect.get(body, 'user') : null
  if (typeof user !== 'object' || user === null) return null
  const id: unknown = Reflect.get(user, 'id')
  const email: unknown = Reflect.get(user, 'email')
  const name: unknown = Reflect.get(user, 'name')
  if (typeof id !== 'string' || typeof email !== 'string') return null
  return { id, email, name: typeof name === 'string' ? name : '' }
}

const codeRowOf = (query: Parameters<Adapter['delete']>[0]): string | null => {
  const [only, ...rest] = query.where
  if (query.model !== ADMIN_CODE_MODEL || rest.length || only?.field !== ADMIN_ROW_ID_FIELD) {
    return null
  }
  return typeof only.value === 'string' ? only.value : null
}

const refusalOf = (status: number, code: string, fallback: AdminErrorCode): AdminErrorCode => {
  if (status === ADMIN_RATE_LIMITED_STATUS) return ADMIN_ERROR_CODES.ADMIN_TOO_MANY_ATTEMPTS
  const known = valuesOf(ADMIN_ERROR_CODES).find((entry) => entry === code)
  if (known) return known
  return status >= ADMIN_SERVER_ERROR_STATUS ? ADMIN_ERROR_CODES.ADMIN_FAILED : fallback
}

export const createAdminAuth = (env: AdminEnv, ports: AdminPorts): AdminAuth | null => {
  const secret = env.ADMIN_AUTH_SECRET ?? ''
  const appOrigin = adminAppOrigin(env)
  const apiOrigin = adminApiOrigin(env)
  if (!env.DB || secret.length < DASHBOARD_AUTH_SECRET_MIN || !appOrigin || !apiOrigin) return null

  const database = drizzle(env.DB as unknown as Parameters<typeof drizzle>[0], {
    schema: adminAuthSchema,
  })
  const secure = new URL(apiOrigin).protocol === DASHBOARD_HTTPS
  const adapter = drizzleAdapter(database, { provider: 'sqlite', schema: adminAuthSchema })
  const spendsCodesOnce = (options: BetterAuthOptions): Adapter => {
    const made = adapter(options)
    return {
      ...made,
      delete: async (query) => {
        const id = codeRowOf(query)
        if (id === null) return made.delete(query)
        const spent = await database
          .delete(adminAuthVerifications)
          .where(eq(adminAuthVerifications.id, id))
          .returning({ id: adminAuthVerifications.id })
        if (!spent.length) throw refusal('BAD_REQUEST', ADMIN_ERROR_CODES.ADMIN_CODE_REFUSED)
      },
    }
  }
  const devCodes = new Map<string, string>()
  const slots = new Map<string, string>()
  const holds = (email: string): Promise<boolean> => isAdminAccount(database, email)
  const showsCodes = (request: Request | undefined): boolean =>
    env.AUTH_DEV_CODES === DASHBOARD_AUTH_ON &&
    !ports.mail &&
    request !== undefined &&
    isLocal(request)

  const auth = betterAuth({
    appName: PRODUCT_NAME,
    baseURL: apiOrigin,
    basePath: ADMIN_API_PATHS.AUTH,
    secret,
    database: spendsCodesOnce,
    telemetry: { enabled: false },
    trustedOrigins: [appOrigin],
    emailAndPassword: { enabled: false },
    session: {
      expiresIn: ADMIN_SESSION_SECONDS,
      updateAge: ADMIN_SESSION_REFRESH_SECONDS,
    },
    advanced: {
      cookiePrefix: ADMIN_COOKIE_PREFIX,
      useSecureCookies: secure,
      defaultCookieAttributes: ADMIN_COOKIE_ATTRIBUTES,
      ipAddress: { ipAddressHeaders: [DASHBOARD_CLIENT_ADDRESS_HEADER] },
    },
    rateLimit: {
      enabled: true,
      storage: 'database',
      window: DASHBOARD_AUTH_RATE_WINDOW_S,
      max: DASHBOARD_AUTH_RATE_MAX,
      customRules: {
        [ADMIN_AUTH_SEND_PATH]: {
          window: DASHBOARD_AUTH_RATE_WINDOW_S,
          max: DASHBOARD_AUTH_SEND_RATE_MAX,
        },
        [ADMIN_AUTH_VERIFY_PATH]: {
          window: DASHBOARD_AUTH_RATE_WINDOW_S,
          max: DASHBOARD_AUTH_VERIFY_RATE_MAX,
        },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (context) => {
        if (context.path !== ADMIN_AUTH_SEND_PATH) return
        const email = emailIn(context.body)
        if (await holds(email)) return
        log.warn(ADMIN_LOG_EVENTS.CODE_NOT_ADMIN, {
          email,
          network: adminNetworkOf(context.request),
        })
        throw new APIError('FORBIDDEN', { code: ADMIN_NOT_ADMIN_SIGNAL })
      }),
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const email = adminEmailOf(user.email)
            if (!user.emailVerified || !(await holds(email))) {
              log.warn(ADMIN_LOG_EVENTS.USER_NOT_ADMIN, { email })
              throw refusal('FORBIDDEN', ADMIN_ERROR_CODES.ADMIN_CODE_REFUSED)
            }
            return { data: { ...user, email, name: nameOf(user.name, email) } }
          },
        },
      },
      session: {
        create: {
          before: async (session) => {
            const email = await emailOfUser(session.userId)
            if (email && (await holds(email))) return
            log.warn(ADMIN_LOG_EVENTS.SESSION_NOT_ADMIN, { email, userId: session.userId })
            throw refusal('FORBIDDEN', ADMIN_ERROR_CODES.ADMIN_CODE_REFUSED)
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
        sendVerificationOTP: async ({ otp }, request) => {
          const slot = request?.headers.get(ADMIN_FORWARD_HEADER) ?? ''
          if (!slots.has(slot)) throw refusal('INTERNAL_SERVER_ERROR', ADMIN_ERROR_CODES.ADMIN_FAILED)
          slots.set(slot, otp)
        },
      }),
    ],
  })

  const emailOfUser = async (userId: string): Promise<string | null> => {
    const context = await auth.$context
    const user = await context.internalAdapter.findUserById(userId)
    return user ? adminEmailOf(user.email) : null
  }

  const mailed = async (mail: AdminMail, email: string, code: string): Promise<void> => {
    try {
      const sent = await mail({
        to: email,
        ...(await systemLetterBody(DASHBOARD_CODE_LETTER, systemBrandOf(ports), {
          [DASHBOARD_CODE_SLOT]: code,
        })),
      })
      if (!sent.accepted) log.error(ADMIN_LOG_EVENTS.CODE_UNSENT, { email, detail: sent.detail })
    } catch (error) {
      log.error(ADMIN_LOG_EVENTS.CODE_UNSENT, {
        email,
        detail: error instanceof Error ? error.message : String(error),
      })
    }
  }

  const codeMade = async (request: Request, email: string): Promise<AdminCodeMade> => {
    const slot = crypto.randomUUID()
    slots.set(slot, '')
    try {
      const response = await auth.handler(
        forwarded(
          request,
          `${apiOrigin}${ADMIN_API_PATHS.AUTH_SEND_CODE}`,
          { [ADMIN_AUTH_FIELDS.EMAIL]: email, [ADMIN_AUTH_FIELDS.TYPE]: ADMIN_CODE_TYPE },
          slot,
        ),
      )
      return { response, code: slots.get(slot) ?? '' }
    } finally {
      slots.delete(slot)
    }
  }

  const issue = async (request: Request, email: string): Promise<void> => {
    const { response, code } = await codeMade(request, email)
    if (!response.ok || !code) {
      const refusal = codeIn(await read(response))
      if (refusal === ADMIN_NOT_ADMIN_SIGNAL) return
      log.error(ADMIN_LOG_EVENTS.CODE_UNMADE, { email, status: response.status, code: refusal })
      return
    }
    const newest = database
      .select({ id: adminAuthVerifications.id })
      .from(adminAuthVerifications)
      .where(ofAddress(email))
      .orderBy(desc(adminAuthVerifications.createdAt), desc(adminAuthVerifications.id))
      .limit(1)
    await database
      .delete(adminAuthVerifications)
      .where(and(ofAddress(email), notInArray(adminAuthVerifications.id, newest)))
    if (ports.mail) {
      await mailed(ports.mail, email, code)
      return
    }
    devCodes.set(email, code)
    log.warn(ADMIN_LOG_EVENTS.CODE_LOCAL, { email, code })
  }

  const issued = (request: Request, email: string): Promise<void> =>
    issue(request, email).catch((error: unknown) => {
      log.error(ADMIN_LOG_EVENTS.CODE_UNMADE, {
        email,
        detail: error instanceof Error ? error.message : String(error),
      })
    })

  const made: AdminAuth = {
    options: (request) => ({
      signIn: Boolean(ports.mail) || showsCodes(request),
      devCodes: showsCodes(request),
    }),
    sendCode: async (request, defer) => {
      const started = Date.now()
      const fields = await fieldsOf(request, [ADMIN_AUTH_FIELDS.EMAIL])
      const email = adminEmailOf(fields?.[ADMIN_AUTH_FIELDS.EMAIL] ?? '')
      if (!EMAIL_ADDRESS_SHAPE.test(email)) return refused(ADMIN_ERROR_CODES.ADMIN_BAD_REQUEST)
      if (!ports.mail && !showsCodes(request)) return refused(ADMIN_ERROR_CODES.ADMIN_MAIL_OFF)
      if (!(await adminCodeAdmitted(database, email, request))) {
        return refused(ADMIN_ERROR_CODES.ADMIN_TOO_MANY_ATTEMPTS)
      }
      await database.delete(adminAuthVerifications).where(ofAddress(email))
      const admin = await holds(email)
      if (!admin) {
        log.warn(ADMIN_LOG_EVENTS.CODE_NOT_ADMIN, { email, network: adminNetworkOf(request) })
      }
      const local = showsCodes(request)
      if (admin && local) await issued(request, email)
      await ports.wait(adminAnswerWait(started, Date.now()))
      if (admin && !local) defer(afterAnswer(() => issued(request, email)))
      return done()
    },
    signIn: async (request) => {
      const fields = await fieldsOf(request, [ADMIN_AUTH_FIELDS.EMAIL, ADMIN_AUTH_FIELDS.CODE])
      const email = adminEmailOf(fields?.[ADMIN_AUTH_FIELDS.EMAIL] ?? '')
      if (!fields || !EMAIL_ADDRESS_SHAPE.test(email)) {
        return { ...refused(ADMIN_ERROR_CODES.ADMIN_BAD_REQUEST), admin: null }
      }
      if (!(await adminGuessAdmitted(database, email, request))) {
        return { ...refused(ADMIN_ERROR_CODES.ADMIN_TOO_MANY_ATTEMPTS), admin: null }
      }
      const response = await auth.handler(
        forwarded(request, `${apiOrigin}${ADMIN_API_PATHS.AUTH_SIGN_IN_CODE}`, {
          [ADMIN_AUTH_FIELDS.EMAIL]: email,
          [ADMIN_AUTH_FIELDS.CODE]: fields[ADMIN_AUTH_FIELDS.CODE] ?? '',
        }),
      )
      const body = await read(response)
      if (!response.ok) {
        const code = refusalOf(response.status, codeIn(body), ADMIN_ERROR_CODES.ADMIN_CODE_REFUSED)
        return { ...refused(code), admin: null }
      }
      log.warn(ADMIN_LOG_EVENTS.SIGNED_IN, { email, network: adminNetworkOf(request) })
      return {
        ...done(response.headers.getSetCookie()),
        admin: { email, name: nameOf(sessionUserIn(body)?.name, email) },
      }
    },
    signOut: async (request) => {
      const response = await auth.handler(
        forwarded(request, `${apiOrigin}${ADMIN_API_PATHS.AUTH_SIGN_OUT}`, {}),
      )
      if (response.ok) return done(response.headers.getSetCookie())
      const code = codeIn(await read(response))
      return refused(refusalOf(response.status, code, ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT))
    },
    adminOf: async (request) => {
      const found = await auth.api.getSession({ headers: request.headers, asResponse: true })
      const cookies = found.headers.getSetCookie()
      const user = sessionUserIn(await read(found))
      if (!user) return { admin: null, cookies }
      const email = adminEmailOf(user.email)
      if (await holds(email)) return { admin: { email, name: nameOf(user.name, email) }, cookies }
      log.warn(ADMIN_LOG_EVENTS.SESSION_NOT_ADMIN, { email, userId: user.id })
      const context = await auth.$context
      await context.internalAdapter.deleteSessions(user.id)
      return { admin: null, cookies: [] }
    },
    devCodeFor: (request, email) =>
      showsCodes(request) ? (devCodes.get(adminEmailOf(email)) ?? null) : null,
  }
  settings.set(made, auth.options)
  return made
}

const auths = new WeakMap<DashboardSqlDatabase, AdminAuth | null>()

export const adminAuthFor = (env: AdminEnv): AdminAuth | null => {
  if (!env.DB) return null
  const known = auths.get(env.DB)
  if (known !== undefined) return known
  const made = createAdminAuth(env, adminPortsFor(env))
  auths.set(env.DB, made)
  return made
}
