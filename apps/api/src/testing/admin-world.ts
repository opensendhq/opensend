import { ADMIN_ACCESS_APPLICATION, ADMIN_ACCESS_KEYS } from '#api/constants/admin-access'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_ACCESS } from '#api/constants/admin-contract'
import { ADMIN_METHODS } from '#api/constants/admin'
import {
  ADMIN_WORLD,
  ADMIN_WORLD_ACCOUNT_PREFIX,
  ADMIN_WORLD_ACCOUNT_SQL,
  ADMIN_WORLD_ADMINS,
  ADMIN_WORLD_CODE,
  ADMIN_WORLD_COOKIE_END,
  ADMIN_WORLD_COOKIE_GONE,
  ADMIN_WORLD_COOKIE_JOIN,
  ADMIN_WORLD_FLAG_SQL,
  ADMIN_WORLD_FORGET_SQL,
  ADMIN_WORLD_HOSTED,
  ADMIN_WORLD_KEY_ID,
  ADMIN_WORLD_KEY_USE,
  ADMIN_WORLD_MAIL_REFUSAL,
  ADMIN_WORLD_MAILS,
  ADMIN_WORLD_NETWORK,
  ADMIN_WORLD_TOKEN_EMAIL,
  ADMIN_WORLD_TOKEN_LIFE,
} from '#api/constants/admin-world'
import {
  DASHBOARD_CLIENT_ADDRESS_HEADER,
  DASHBOARD_CONTENT_TYPE_HEADER,
  DASHBOARD_JSON_TYPE,
  DASHBOARD_ORIGIN_HEADER,
} from '#api/constants/dashboard'
import { DASHBOARD_COOKIE_HEADER } from '#api/constants/dashboard-auth'
import { createAdminAuth } from '#api/lib/admin/auth'
import { adminGroupApp } from '#api/routes/admin-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { AdminEnv, AdminPorts } from '#api/types/interfaces/admin'
import type {
  AdminCallAnswer,
  AdminTokenOptions,
  AdminWorldAccount,
  AdminWorldOptions,
} from '#api/types/interfaces/admin-world'
import type { DashboardSystemMail } from '#api/types/interfaces/dashboard'
import type { AdminWorldHeaders } from '#api/types/types/admin-world'
import type { ExecutionContext } from 'hono'
import { SignJWT, exportJWK, generateKeyPair } from 'jose'
import type { JSONWebKeySet } from 'jose'

export const accessTeam = async () => {
  const algorithm = ADMIN_ACCESS_KEYS.ALGORITHM
  const team = await generateKeyPair(algorithm, { extractable: true })
  const foreign = await generateKeyPair(algorithm, { extractable: true })
  const published: JSONWebKeySet = {
    keys: [
      {
        ...(await exportJWK(team.publicKey)),
        kid: ADMIN_WORLD_KEY_ID,
        alg: algorithm,
        use: ADMIN_WORLD_KEY_USE,
      },
    ],
  }
  const tokenFor = async (options: AdminTokenOptions = {}): Promise<string> =>
    new SignJWT({
      type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE,
      email: ADMIN_WORLD_TOKEN_EMAIL,
      ...options.claims,
    })
      .setProtectedHeader({ alg: algorithm, kid: options.kid ?? ADMIN_WORLD_KEY_ID })
      .setIssuer(options.issuer ?? ADMIN_ACCESS_APPLICATION.TEAM_URL)
      .setAudience([options.audience ?? ADMIN_ACCESS_APPLICATION.AUDIENCE])
      .setIssuedAt()
      .setExpirationTime(options.expiresIn ?? ADMIN_WORLD_TOKEN_LIFE)
      .sign(options.key ?? team.privateKey)
  return { team, foreign, published, tokenFor, valid: await tokenFor() }
}

const parsed = (text: string): unknown => {
  try {
    return text ? JSON.parse(text) : null
  } catch {
    return text
  }
}

export const adminWorld = (options: AdminWorldOptions = {}) => {
  const db = sqliteD1()
  const env: AdminEnv = { ...ADMIN_WORLD_HOSTED, ...options.env, DB: db }
  const sent: DashboardSystemMail[] = []
  const waits: number[] = []
  let accounts = 0
  const account = (email: string, held: AdminWorldAccount = {}): void => {
    accounts += 1
    db.raw
      .query(ADMIN_WORLD_ACCOUNT_SQL)
      .run(
        `${ADMIN_WORLD_ACCOUNT_PREFIX}${accounts}`,
        email,
        email,
        held.verified === false ? 0 : 1,
        Date.now(),
        held.admin === false ? 0 : 1,
      )
  }
  const grant = (email: string): void => void db.raw.query(ADMIN_WORLD_FLAG_SQL).run(1, email)
  const revoke = (email: string): void => void db.raw.query(ADMIN_WORLD_FLAG_SQL).run(0, email)
  const forget = (email: string): void => void db.raw.query(ADMIN_WORLD_FORGET_SQL).run(email)
  for (const email of options.admins ?? ADMIN_WORLD_ADMINS) account(email)
  const wait = async (ms: number): Promise<void> => {
    waits.push(ms)
  }
  const mail: AdminPorts['mail'] =
    options.mail === ADMIN_WORLD_MAILS.OFF
      ? null
      : async (letter) => {
          if (options.mail === ADMIN_WORLD_MAILS.FAILING) {
            return { accepted: false, detail: ADMIN_WORLD_MAIL_REFUSAL }
          }
          sent.push(letter)
          return { accepted: true, detail: '' }
        }
  const ports: AdminPorts = options.ports
    ? { ...options.ports(env), wait }
    : { mail, appUrl: null, wait, billing: options.billing ?? null }
  const made = createAdminAuth(env, ports)
  const auth = options.auth ? options.auth(made) : made
  const app = adminGroupApp({ auth: () => auth, ports: () => ports })
  const background: Promise<unknown>[] = []
  const context = {
    waitUntil: (work: Promise<unknown>): void => void background.push(work),
    passThroughOnException: (): void => {},
  } as ExecutionContext
  const settle = async (): Promise<void> => {
    await Promise.all(background.splice(0))
  }
  const reachable = URL.canParse(env.ADMIN_API_URL ?? '') ? env.ADMIN_API_URL : ADMIN_WORLD.API
  const host = options.host ?? reachable
  const panel = options.panel ?? env.ADMIN_APP_URL ?? ADMIN_WORLD.PANEL

  let browsers = 0

  const browser = (address?: string) => {
    browsers += 1
    const from = address ?? `${ADMIN_WORLD_NETWORK}${browsers}`
    const jar = new Map<string, string>()
    const kept = (cookies: string[]): void => {
      for (const cookie of cookies) {
        const [pair = ''] = cookie.split(ADMIN_WORLD_COOKIE_END)
        const at = pair.indexOf('=')
        const name = pair.slice(0, at)
        const value = pair.slice(at + 1)
        if (!value || ADMIN_WORLD_COOKIE_GONE.test(cookie)) jar.delete(name)
        else jar.set(name, value)
      }
    }
    const call = async (
      method: string,
      path: string,
      body?: unknown,
      headers: AdminWorldHeaders = {},
    ): Promise<AdminCallAnswer> => {
      const sending = new Headers({
        [DASHBOARD_ORIGIN_HEADER]: panel,
        [DASHBOARD_CLIENT_ADDRESS_HEADER]: from,
        [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: ADMIN_ACCESS.REQUESTED_WITH_VALUE,
      })
      if (options.token) sending.set(ADMIN_ACCESS_APPLICATION.TOKEN_HEADER, options.token)
      if (body !== undefined) sending.set(DASHBOARD_CONTENT_TYPE_HEADER, DASHBOARD_JSON_TYPE)
      if (jar.size) {
        const held = [...jar].map(([name, value]) => `${name}=${value}`)
        sending.set(DASHBOARD_COOKIE_HEADER, held.join(ADMIN_WORLD_COOKIE_JOIN))
      }
      for (const [name, value] of Object.entries(headers)) {
        if (value === null) sending.delete(name)
        else sending.set(name, value)
      }
      const ready = typeof body === 'string' || body instanceof ReadableStream
      const payload = ready ? body : JSON.stringify(body)
      const answer = await app.fetch(
        new Request(`${host}${path}`, {
          method,
          redirect: 'manual',
          headers: sending,
          body: body === undefined ? undefined : payload,
          duplex: 'half',
        } as RequestInit),
        env,
        context,
      )
      if (!options.holds) await settle()
      const cookies = answer.headers.getSetCookie()
      kept(cookies)
      return {
        status: answer.status,
        body: parsed(await answer.text()),
        cookies,
        headers: answer.headers,
      }
    }
    const codeFor = (email: string): string => {
      const letter = sent.findLast((entry) => entry.to === email.toLowerCase())
      return ADMIN_WORLD_CODE.exec(letter?.text ?? '')?.[1] ?? ''
    }
    const askCode = (email: string) =>
      call(ADMIN_METHODS.POST, ADMIN_API_PATHS.AUTH_SEND_CODE, { email })
    const enterCode = (email: string, otp: string) =>
      call(ADMIN_METHODS.POST, ADMIN_API_PATHS.AUTH_SIGN_IN_CODE, { email, otp })
    const signIn = async (email: string): Promise<AdminCallAnswer> => {
      await askCode(email)
      return enterCode(email, codeFor(email))
    }
    return { call, codeFor, askCode, enterCode, signIn, jar }
  }

  const rows = (table: string): any[] => db.raw.query(`SELECT * FROM ${table}`).all()

  return {
    app,
    env,
    db,
    sent,
    waits,
    background,
    settle,
    made,
    browser,
    rows,
    account,
    grant,
    revoke,
    forget,
  }
}
