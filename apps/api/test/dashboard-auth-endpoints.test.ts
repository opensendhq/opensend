import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const OWNER = 'owner@example.com'
const PASSWORD = 'Correct-horse-9'
const BASE: DashboardEnv = {
  AUTH_SECRET: 'a-secret-that-is-long-enough-for-tests-0123456789',
  APP_URL: APP,
  API_URL: API,
}

const CLOSED: [string, string][] = [
  ['POST', '/forget-password/email-otp'],
  ['POST', '/email-otp/request-password-reset'],
  ['POST', '/email-otp/reset-password'],
  ['POST', '/email-otp/check-verification-otp'],
  ['POST', '/email-otp/verify-email'],
  ['POST', '/email-otp/request-email-change'],
  ['POST', '/email-otp/change-email'],
  ['POST', '/request-password-reset'],
  ['POST', '/reset-password'],
  ['GET', '/reset-password/abc'],
  ['POST', '/sign-up/email'],
  ['POST', '/send-verification-email'],
  ['GET', '/verify-email'],
  ['POST', '/verify-password'],
  ['POST', '/update-user'],
  ['POST', '/update-session'],
  ['POST', '/change-email'],
  ['POST', '/delete-user'],
  ['GET', '/delete-user/callback'],
  ['POST', '/link-social'],
  ['POST', '/unlink-account'],
  ['GET', '/account-info'],
  ['POST', '/get-access-token'],
  ['POST', '/refresh-token'],
  ['GET', '/list-sessions'],
  ['POST', '/revoke-session'],
  ['POST', '/revoke-sessions'],
  ['POST', '/revoke-other-sessions'],
  ['GET', '/ok'],
  ['GET', '/error'],
]

const worldOf = (extra: DashboardEnv = {}) => {
  const db = sqliteD1()
  const env: DashboardEnv = { ...BASE, DB: db, ...extra }
  const store = d1DashboardStore(db)
  const sent: DashboardSystemMail[] = []
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    passwords: env.AUTH_PASSWORDS === 'on',
    mail: async (mail) => {
      sent.push(mail)
      return { accepted: true, detail: '' }
    },
  }
  const auth = createDashboardAuth(env, store, ports)
  if (!auth) throw new Error('sign-in is off in this world')
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => auth,
    platform: () => null,
  })
  const jar = new Map<string, string>()
  let calls = 0
  const call = async (method: string, path: string, body?: unknown) => {
    calls += 1
    const answer = await app.fetch(
      new Request(`${API}${path}`, {
        method,
        redirect: 'manual',
        headers: {
          origin: APP,
          'cf-connecting-ip': `203.0.113.${calls}`,
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...(jar.size ? { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    )
    for (const cookie of answer.headers.getSetCookie()) {
      const [pair = ''] = cookie.split(';')
      const at = pair.indexOf('=')
      const value = pair.slice(at + 1)
      if (!value || /max-age=0/i.test(cookie)) jar.delete(pair.slice(0, at))
      else jar.set(pair.slice(0, at), value)
    }
    const text = await answer.text()
    let parsed: any = null
    try {
      parsed = text ? JSON.parse(text) : null
    } catch {
      parsed = text
    }
    return { status: answer.status, body: parsed }
  }
  const codeFor = (email: string): string => {
    const mail = [...sent].reverse().find((entry) => entry.to === email)
    return /\b(\d{6})\b/.exec(mail?.text ?? '')?.[1] ?? ''
  }
  const signIn = async (email: string) => {
    expect(
      (await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })).status,
    ).toBe(200)
    const done = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp: codeFor(email) })
    expect(done.status).toBe(200)
  }
  return { auth, call, codeFor, sent, signIn }
}

const under = (path: string): string => `${API_PATHS.DASHBOARD_AUTH}${path}`

describe('the sign-in endpoints the product does not use', () => {
  test('nobody sets a password on a server of one\'s own with a code from the library', async () => {
    const { auth, call, codeFor, sent } = worldOf({ AUTH_PASSWORDS: 'on', SELF_HOSTED: 'on' })
    await auth.createUser({ email: OWNER, password: PASSWORD, name: 'Owner' })
    for (const path of ['/forget-password/email-otp', '/email-otp/request-password-reset']) {
      const asked = await call('POST', under(path), { email: OWNER })
      expect({ path, status: asked.status, mails: sent.length }).toEqual({ path, status: 404, mails: 0 })
    }
    await call('POST', under('/email-otp/reset-password'), {
      email: OWNER,
      otp: codeFor(OWNER),
      password: 'x-of-the-attacker',
    })
    const taken = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, {
      email: OWNER,
      password: 'x-of-the-attacker',
    })
    expect(taken.status).toBe(401)
    const still = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, {
      email: OWNER,
      password: PASSWORD,
    })
    expect(still.status).toBe(200)
  })

  test('are not there for a signed-in person, on our cloud and on a server of one\'s own', async () => {
    for (const extra of [{}, { AUTH_PASSWORDS: 'on', SELF_HOSTED: 'on' }]) {
      const { call, signIn, sent } = worldOf(extra)
      await signIn('ada@example.com')
      const mails = sent.length
      for (const [method, path] of CLOSED) {
        const answer = await call(
          method,
          under(path),
          method === 'POST'
            ? {
                email: 'ada@example.com',
                name: 'Eve',
                image: 'https://tracker.example.net/a.png',
                type: 'sign-in',
                provider: 'google',
                providerId: 'google',
                otp: '123456',
                password: PASSWORD,
              }
            : undefined,
        )
        expect({ path, status: answer.status }).toEqual({ path, status: 404 })
      }
      expect(sent).toHaveLength(mails)
      const account = await call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      expect(account.body.user).toMatchObject({ email: 'ada@example.com', image: null })
      expect(account.body.user.name).not.toBe('Eve')
    }
  })

  test('nobody signs in with a password or changes one where the product has none', async () => {
    const { call, signIn } = worldOf()
    await signIn('ada@example.com')
    for (const path of [API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, API_PATHS.DASHBOARD_AUTH_CHANGE_PASSWORD]) {
      const answer = await call('POST', path, {
        email: 'ada@example.com',
        password: PASSWORD,
        currentPassword: PASSWORD,
        newPassword: 'Another-horse-7',
      })
      expect({ path, status: answer.status }).toEqual({ path, status: 404 })
    }
  })

  test('a code is mailed to sign in and for nothing else', async () => {
    const { auth, call, sent } = worldOf()
    await auth.createUser({ email: OWNER, password: PASSWORD, name: 'Owner' })
    for (const type of ['forget-password', 'email-verification', 'change-email', undefined, 7]) {
      const asked = await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email: OWNER, type })
      expect({ type, refused: asked.status >= 400 }).toEqual({ type, refused: true })
    }
    expect(sent).toHaveLength(0)
    const asked = await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email: OWNER, type: 'sign-in' })
    expect(asked.status).toBe(200)
    expect(sent).toHaveLength(1)
  })

  test('a token of a provider does not sign anybody in: a sign-in goes through the provider and back', async () => {
    const { call } = worldOf({ GOOGLE_CLIENT_ID: 'g-id', GOOGLE_CLIENT_SECRET: 'g-secret' })
    const answer = await call('POST', API_PATHS.DASHBOARD_AUTH_SOCIAL, {
      provider: 'google',
      idToken: { token: 'a.b.c' },
    })
    expect([answer.status, answer.body.code]).toEqual([400, 'way_not_offered'])
    const started = await call('POST', API_PATHS.DASHBOARD_AUTH_SOCIAL, { provider: 'google', callbackURL: `${APP}/` })
    expect(started.status).toBe(200)
  })

  test('a slash, a capital or an escape in the address opens nothing', async () => {
    const { auth, call, sent } = worldOf({ AUTH_PASSWORDS: 'on', SELF_HOSTED: 'on' })
    await auth.createUser({ email: OWNER, password: PASSWORD, name: 'Owner' })
    for (const path of [
      '/forget-password/email-otp/',
      '//forget-password/email-otp',
      '/forget-password//email-otp',
      '/forget%2Dpassword/email-otp',
      '/Forget-Password/email-otp',
      '/callback/../forget-password/email-otp',
      '/callback/%2e%2e/forget-password/email-otp',
      '/callback/google/../../forget-password/email-otp',
      '/callback/google%2F..%2F..%2Fforget-password%2Femail-otp',
    ]) {
      const answer = await call('POST', under(path), { email: OWNER })
      expect({ path, open: answer.status < 300, mails: sent.length }).toEqual({ path, open: false, mails: 0 })
    }
  })

  test('the ones the product uses still answer', async () => {
    const { auth, call, signIn } = worldOf({
      AUTH_PASSWORDS: 'on',
      SELF_HOSTED: 'on',
      GITHUB_CLIENT_ID: 'gh-id',
      GITHUB_CLIENT_SECRET: 'gh-secret',
    })
    await auth.createUser({ email: OWNER, password: PASSWORD, name: 'Owner' })
    const social = await call('POST', API_PATHS.DASHBOARD_AUTH_SOCIAL, { provider: 'github', callbackURL: `${APP}/` })
    expect(social.status).toBe(200)
    expect(new URL(social.body.url).hostname).toBe('github.com')
    const back = await call('GET', `${fillPath(API_PATHS.DASHBOARD_AUTH_CALLBACK, { provider: 'github' })}?code=x&state=y`)
    expect(back.status).toBe(302)
    expect((await call('GET', API_PATHS.DASHBOARD_AUTH_SESSION)).status).toBe(200)
    const inside = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, { email: OWNER, password: PASSWORD })
    expect(inside.status).toBe(200)
    expect((await call('GET', under('/list-accounts'))).status).toBe(200)
    const changed = await call('POST', API_PATHS.DASHBOARD_AUTH_CHANGE_PASSWORD, {
      currentPassword: PASSWORD,
      newPassword: 'Another-horse-7',
    })
    expect(changed.status).toBe(200)
    expect((await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_OUT, {})).status).toBe(200)
    await signIn(OWNER)
  })
})
