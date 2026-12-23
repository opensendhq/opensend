import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_CODE_ASKED,
  DASHBOARD_PASSWORD_ATTEMPTS,
  DASHBOARD_SESSION_TOKEN_SUFFIX,
} from '#api/constants/dashboard-auth'
import {
  DASHBOARD_REVIEW_ASKED,
  DASHBOARD_REVIEW_PASSWORD_MIN,
} from '#api/constants/dashboard-review'
import { DASHBOARD_BOT_CHECK_OUTCOMES } from '#api/constants/dashboard-sets'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { reviewAccountOf } from '#api/lib/dashboard/review-account'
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
const REVIEWER = 'reviewer@example.com'
const PASSWORD = 'a-long-password-for-reviewers-only'
const NETWORK = '203.0.113.7'
const ON: DashboardEnv = { REVIEW_EMAIL: REVIEWER, REVIEW_PASSWORD: PASSWORD }
const OFF: Record<string, DashboardEnv> = {
  'nothing is set': {},
  'only the address is set': { REVIEW_EMAIL: REVIEWER },
  'only the password is set': { REVIEW_PASSWORD: PASSWORD },
  'the password is short': {
    REVIEW_EMAIL: REVIEWER,
    REVIEW_PASSWORD: 'x'.repeat(DASHBOARD_REVIEW_PASSWORD_MIN - 1),
  },
  'the address is not one': { REVIEW_EMAIL: 'reviewer', REVIEW_PASSWORD: PASSWORD },
  'accounts have passwords of their own': { ...ON, AUTH_PASSWORDS: 'on', SELF_HOSTED: 'on' },
}

const worldOf = (extra: DashboardEnv = ON, more: Partial<DashboardPorts> = {}) => {
  const db = sqliteD1()
  const env: DashboardEnv = {
    AUTH_SECRET: 'a-secret-that-is-long-enough-for-tests-0123456789',
    APP_URL: APP,
    API_URL: API,
    DB: db,
    ...extra,
  }
  const store = d1DashboardStore(db)
  const mails: DashboardSystemMail[] = []
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    passwords: env.AUTH_PASSWORDS === 'on',
    mail: async (mail) => {
      mails.push(mail)
      return { accepted: true, detail: '' }
    },
    ...more,
  }
  const auth = createDashboardAuth(env, store, ports)
  if (!auth) throw new Error('sign-in is off in this world')
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => auth,
    platform: () => null,
  })
  const call = async (
    method: string,
    path: string,
    { body, headers = {} }: { body?: unknown; headers?: Record<string, string> } = {},
  ) => {
    await db.prepare('DELETE FROM auth_rate_limits').run()
    const answer = await app.fetch(
      new Request(`${API}${path}`, {
        method,
        headers: {
          origin: APP,
          'cf-connecting-ip': NETWORK,
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    )
    const cookie = answer.headers
      .getSetCookie()
      .map((one) => one.split(';')[0] ?? '')
      .find((pair) => pair.includes(DASHBOARD_SESSION_TOKEN_SUFFIX))
    const read: any = await answer.json().catch(() => null)
    return { status: answer.status, body: read, cookie: cookie ?? '' }
  }
  const ask = (email: string) =>
    call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { body: { email, type: 'sign-in' } })
  const signIn = (body: unknown, headers: Record<string, string> = {}) =>
    call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_REVIEW, { body, headers })
  return { auth, call, ask, signIn, mails }
}

describe('the account that reviewers sign in to', () => {
  test('its address is asked for the password and mailed nothing, every other one gets a code', async () => {
    const { ask, mails } = worldOf()
    for (const typed of [REVIEWER, ` ${REVIEWER.toUpperCase()} `]) {
      const asked = await ask(typed)
      expect([asked.status, asked.body]).toEqual([200, DASHBOARD_REVIEW_ASKED])
    }
    expect(mails).toHaveLength(0)
    const other = await ask('ada@example.com')
    expect([other.status, other.body]).toEqual([200, DASHBOARD_CODE_ASKED])
    expect(mails.map((mail) => mail.to)).toEqual(['ada@example.com'])
  })

  test('the password opens one ordinary account, made the first time', async () => {
    const { auth, call, signIn } = worldOf()
    const first = await signIn({ email: REVIEWER.toUpperCase(), password: PASSWORD })
    expect(first.status).toBe(200)
    expect(JSON.stringify(first.body)).not.toContain(first.cookie.split('=')[1] ?? '')
    const account = await call('GET', API_PATHS.DASHBOARD_ACCOUNT, { headers: { cookie: first.cookie } })
    expect(account.status).toBe(200)
    expect(account.body.user).toMatchObject({ email: REVIEWER, image: null })
    const again = await signIn({ email: REVIEWER, password: PASSWORD })
    expect(again.status).toBe(200)
    expect(again.cookie).not.toBe(first.cookie)
    expect(await auth.userCount()).toBe(1)
  })

  test('a wrong password, another address or half a pair opens nothing', async () => {
    const { auth, signIn } = worldOf()
    await auth.createUser({ email: 'ada@example.com', password: 'Correct-horse-9', name: 'Ada' })
    for (const body of [
      { email: REVIEWER, password: `${PASSWORD}x` },
      { email: REVIEWER, password: PASSWORD.toUpperCase() },
      { email: REVIEWER, password: '' },
      { email: REVIEWER },
      { password: PASSWORD },
      { email: 'ada@example.com', password: PASSWORD },
      { email: 'ada@example.com', password: 'Correct-horse-9' },
      { email: [REVIEWER], password: [PASSWORD] },
      {},
    ]) {
      const answer = await signIn(body)
      expect({ body, status: answer.status, cookie: answer.cookie }).toEqual({ body, status: 401, cookie: '' })
    }
    expect(await auth.userCount()).toBe(1)
  })

  test('guessing stops after ten tries from one network, the right password included', async () => {
    const { signIn } = worldOf()
    for (let index = 0; index < DASHBOARD_PASSWORD_ATTEMPTS; index += 1) {
      expect((await signIn({ email: REVIEWER, password: `wrong-${index}` })).status).toBe(401)
    }
    expect((await signIn({ email: REVIEWER, password: PASSWORD })).status).toBe(429)
    const elsewhere = await signIn({ email: REVIEWER, password: PASSWORD }, { 'cf-connecting-ip': '198.51.100.4' })
    expect(elsewhere.status).toBe(200)
  })

  test('another site cannot use it, and the check that a visitor is a person still stands', async () => {
    const { signIn } = worldOf()
    const foreign = await signIn({ email: REVIEWER, password: PASSWORD }, { origin: 'https://evil.example' })
    expect([foreign.status, foreign.cookie]).toEqual([403, ''])
    const checked = worldOf(ON, {
      botCheck: { siteKey: 'a-key', passes: async () => DASHBOARD_BOT_CHECK_OUTCOMES.REFUSED },
    })
    expect((await checked.ask(REVIEWER)).status).toBe(403)
  })

  test('the page is told nothing about it', async () => {
    const [on, off] = await Promise.all(
      [ON, {}].map((extra) => worldOf(extra).call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)),
    )
    expect(on?.status).toBe(200)
    expect(on?.body).toEqual(off?.body)
  })

  test.each(Object.keys(OFF))('is not there while %s', async (reason) => {
    const extra = OFF[reason] ?? {}
    expect(reviewAccountOf(extra)).toBeNull()
    const { ask, mails, signIn } = worldOf(extra)
    const asked = await ask(REVIEWER)
    expect([asked.status, asked.body]).toEqual([200, DASHBOARD_CODE_ASKED])
    expect(mails).toHaveLength(1)
    const answer = await signIn({ email: REVIEWER, password: extra.REVIEW_PASSWORD ?? PASSWORD })
    expect([answer.status, answer.cookie]).toEqual([404, ''])
  })
})
