import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import {
  ADMIN_AUTH_BODY_MAX_BYTES,
  ADMIN_COOKIE_PREFIX,
  ADMIN_ERROR_DETAILS,
  ADMIN_LOG_EVENTS,
  ADMIN_SESSION_REFRESH_SECONDS,
  ADMIN_SESSION_SECONDS,
} from '#api/constants/admin'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_ACCESS, ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_CODE_WINDOW_MS,
  DASHBOARD_CODES_PER_NETWORK,
  DASHBOARD_CODES_PER_WINDOW,
} from '#api/constants/dashboard'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import { valuesOf } from '#api/constants/sets'
import { forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { adminEmailsOf, isAdminEmail } from '#api/lib/admin/emails'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv, DashboardPorts, DashboardSystemMail } from '#api/types/interfaces/dashboard'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ADMIN_WORLD, ADMIN_WORLD_LOCAL } from '#api/constants/admin-world'
import { accessTeam, adminWorld } from '#api/testing/admin-world'
import type {
  AdminCallAnswer as CallAnswer,
  AdminWorldOptions as WorldOptions,
} from '#api/types/interfaces/admin-world'

const { ADA, EVE, GRACE, LOCAL_API } = ADMIN_WORLD
const LOCAL = ADMIN_WORLD_LOCAL

const access = await accessTeam()
const realFetch = globalThis.fetch
const WINDOW_START = Date.UTC(2026, 11, 6, 12, 0, 30)
const MINUTE = 60_000
const SEND = ADMIN_API_PATHS.AUTH_SEND_CODE
const VERIFY = ADMIN_API_PATHS.AUTH_SIGN_IN_CODE
const SIGN_OUT = ADMIN_API_PATHS.AUTH_SIGN_OUT
const SESSION = ADMIN_API_PATHS.SESSION
const SESSION_COOKIE = `__Secure-${ADMIN_COOKIE_PREFIX}.session_token`
const PLAIN_SESSION_COOKIE = `${ADMIN_COOKIE_PREFIX}.session_token`
const CODES = ADMIN_ERROR_CODES

let logged: unknown[][] = []

beforeEach(() => {
  forgetAdminAccessKeys()
  setSystemTime()
  globalThis.fetch = mock(async () => Response.json(access.published)) as unknown as typeof fetch
  logged = []
  spyOn(console, 'warn').mockImplementation((...args: unknown[]) => void logged.push(args))
  spyOn(console, 'error').mockImplementation((...args: unknown[]) => void logged.push(args))
})

afterEach(() => {
  globalThis.fetch = realFetch
  setSystemTime()
  mock.restore()
  forgetAdminAccessKeys()
})

const hosted = (options: WorldOptions = {}) => adminWorld({ token: access.valid, ...options })

const at = async (when: number, options: WorldOptions = {}) => {
  setSystemTime(new Date(when))
  return adminWorld({ token: await access.tokenFor({ expiresIn: '48h' }), ...options })
}

const later = (ms: number): void => {
  setSystemTime(new Date(Date.now() + ms))
}

const local = (options: WorldOptions = {}) =>
  adminWorld({ mail: 'off', ...options, env: { ...LOCAL, AUTH_DEV_CODES: 'on', ...options.env } })

const codeOf = (answer: CallAnswer): string | undefined => answer.body?.error?.code

const comparable = (answer: CallAnswer) => ({
  status: answer.status,
  body: answer.body,
  cookies: answer.cookies,
  headers: [...answer.headers].filter(([name]) => name !== 'x-request-id'),
})

const loggedEvents = (): string[] => logged.map((entry) => String(entry[1]))

const hashOf = async (code: string): Promise<string> =>
  Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code))).toString(
    'base64url',
  )

const expectRefusal = (answer: CallAnswer, code: string): void => {
  expect(codeOf(answer)).toBe(code)
  const detail = ADMIN_ERROR_DETAILS[code as keyof typeof ADMIN_ERROR_DETAILS]
  expect(answer.status).toBe(detail.status)
  expect(answer.body.error).toEqual({
    type: detail.type,
    code,
    message: detail.message,
    messageKey: detail.messageKey,
    requestId: answer.headers.get('x-request-id'),
  })
  expect(answer.headers.get(ADMIN_ACCESS.MARK_HEADER)).toBe(ADMIN_ACCESS.PASSED_VALUE)
}

describe('signing in to the admin API', () => {
  test('a listed address gets a six-digit code by mail, stored hashed, and then a session', async () => {
    const { browser, sent, rows } = hosted()
    const ada = browser()
    expectRefusal(await ada.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)

    const asked = await ada.askCode(ADA)
    expect(asked.status).toBe(200)
    expect(asked.body).toEqual({ success: true })
    expect(asked.headers.get(ADMIN_ACCESS.MARK_HEADER)).toBe(ADMIN_ACCESS.PASSED_VALUE)
    expect(sent).toHaveLength(1)
    expect(sent[0]?.to).toBe(ADA)
    expect(sent[0]?.subject).toContain('sign-in code')
    expect(sent[0]?.html).toContain(ada.codeFor(ADA))
    const code = ada.codeFor(ADA)
    expect(code).toMatch(/^\d{6}$/)
    const stored = rows('admin_auth_verifications')
    expect(stored).toHaveLength(1)
    expect(stored[0].identifier).toBe(`sign-in-otp-${ADA}`)
    expect(stored[0].value).toBe(`${await hashOf(code)}:0`)
    expect(JSON.stringify(stored)).not.toContain(code)
    expect(stored[0].expires_at - Date.now()).toBeGreaterThan(9 * MINUTE)
    expect(stored[0].expires_at - Date.now()).toBeLessThanOrEqual(10 * MINUTE)

    const done = await ada.enterCode(ADA, code)
    expect(done.status).toBe(200)
    expect(done.body).toEqual({ email: ADA, name: 'ada' })
    expect(done.headers.get(ADMIN_ACCESS.MARK_HEADER)).toBe(ADMIN_ACCESS.PASSED_VALUE)
    expect(loggedEvents()).toContain(ADMIN_LOG_EVENTS.SIGNED_IN)

    const me = await ada.call('GET', SESSION)
    expect(me.status).toBe(200)
    expect(me.body).toEqual({ email: ADA, name: 'ada' })
    expect(me.headers.get(ADMIN_ACCESS.MARK_HEADER)).toBe(ADMIN_ACCESS.PASSED_VALUE)
    expect(rows('admin_auth_users').map((user) => [user.email, user.name])).toEqual([[ADA, 'ada']])
    expect(rows('admin_auth_sessions')).toHaveLength(1)
  })

  test('the answer to a sign-in never carries the session token', async () => {
    const { browser, rows } = hosted()
    const done = await browser().signIn(ADA)
    const [session] = rows('admin_auth_sessions')
    expect(session.token.length).toBeGreaterThan(10)
    expect(JSON.stringify(done.body)).not.toContain(session.token)
    expect(Object.keys(done.body)).toEqual(['email', 'name'])
  })

  test('capitals and spaces around the address do not matter, and it is one admin', async () => {
    const { browser, sent, rows } = hosted()
    const ada = browser()
    const asked = await ada.askCode('  Ada@Example.TEST ')
    expect(asked.status).toBe(200)
    expect(sent.map((letter) => letter.to)).toEqual([ADA])
    const done = await ada.enterCode('ADA@EXAMPLE.TEST', ada.codeFor(ADA))
    expect(done.status).toBe(200)
    expect(done.body.email).toBe(ADA)
    await browser().signIn(ADA)
    expect(rows('admin_auth_users')).toHaveLength(1)
  })

  test('a code works once', async () => {
    const { browser } = hosted()
    const ada = browser()
    await ada.askCode(ADA)
    const code = ada.codeFor(ADA)
    expect((await ada.enterCode(ADA, code)).status).toBe(200)
    const replay = await browser().enterCode(ADA, code)
    expectRefusal(replay, CODES.ADMIN_CODE_REFUSED)
    expect(replay.cookies).toEqual([])
  })

  test('a wrong code is refused, and five wrong guesses burn the right one', async () => {
    const { browser, rows } = hosted()
    const ada = browser()
    await ada.askCode(ADA)
    const right = ada.codeFor(ADA)
    const wrong = right === '000000' ? '111111' : '000000'
    for (let guess = 0; guess < 5; guess += 1) {
      const miss = await ada.enterCode(ADA, wrong)
      expectRefusal(miss, CODES.ADMIN_CODE_REFUSED)
      expect(miss.cookies).toEqual([])
    }
    const late = await ada.enterCode(ADA, right)
    expectRefusal(late, CODES.ADMIN_CODE_REFUSED)
    expectRefusal(await ada.enterCode(ADA, right), CODES.ADMIN_CODE_REFUSED)
    expect(rows('admin_auth_sessions')).toEqual([])
    expectRefusal(await ada.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
  })

  test('four wrong guesses still leave the right code working', async () => {
    const { browser } = hosted()
    const ada = browser()
    await ada.askCode(ADA)
    const right = ada.codeFor(ADA)
    const wrong = right === '000000' ? '111111' : '000000'
    for (let guess = 0; guess < 4; guess += 1) await ada.enterCode(ADA, wrong)
    expect((await ada.enterCode(ADA, right)).status).toBe(200)
  })

  test('a code stops working after ten minutes', async () => {
    const { browser } = await at(WINDOW_START)
    const ada = browser()
    await ada.askCode(ADA)
    const code = ada.codeFor(ADA)
    later(10 * MINUTE + 1000)
    expectRefusal(await ada.enterCode(ADA, code), CODES.ADMIN_CODE_REFUSED)
    const grace = browser()
    await grace.askCode(GRACE)
    later(9 * MINUTE)
    expect((await grace.enterCode(GRACE, grace.codeFor(GRACE))).status).toBe(200)
  })

  test('the request cannot ask for another kind of code', async () => {
    const { browser, rows } = hosted()
    const ada = browser()
    const asked = await ada.call('POST', SEND, { email: ADA, type: 'forget-password' })
    expect(asked.status).toBe(200)
    expect(rows('admin_auth_verifications').map((row) => row.identifier)).toEqual([
      `sign-in-otp-${ADA}`,
    ])
  })
})

describe('who is on the admin list', () => {
  test('the list is split on commas and white space, trimmed and lowercased', () => {
    expect(adminEmailsOf(' Ada@Example.test,grace@example.test  linus@example.test\n\tKen@Example.TEST,, ')).toEqual([
      'ada@example.test',
      'grace@example.test',
      'linus@example.test',
      'ken@example.test',
    ])
    expect(adminEmailsOf(undefined)).toEqual([])
    expect(adminEmailsOf('')).toEqual([])
    expect(adminEmailsOf(' , ,\n')).toEqual([])
    expect(isAdminEmail('ada@example.test', ' ADA@example.test ')).toBe(true)
    expect(isAdminEmail('ada@example.test', 'ada@example.test.evil.test')).toBe(false)
    expect(isAdminEmail('ada@example.test', 'xada@example.test')).toBe(false)
    expect(isAdminEmail('ada@example.test;grace@example.test', 'ada@example.test')).toBe(false)
    expect(isAdminEmail('', '')).toBe(false)
    expect(isAdminEmail(undefined, '')).toBe(false)
    expect(isAdminEmail(' , ', ' ')).toBe(false)
    expect(isAdminEmail('*', 'ada@example.test')).toBe(false)
    expect(isAdminEmail('@example.test', 'ada@example.test')).toBe(false)
  })

  test('an unlisted address gets the answer a listed one gets, no mail, no stored code, and a log line', async () => {
    const { browser, sent, rows } = hosted()
    const listed = await browser('203.0.113.7').askCode(ADA)
    const unlisted = await browser('203.0.113.8').askCode(EVE)
    expect(unlisted.status).toBe(200)
    expect(comparable(unlisted)).toEqual(comparable(listed))
    expect(sent.map((letter) => letter.to)).toEqual([ADA])
    expect(rows('admin_auth_verifications').map((row) => row.identifier)).toEqual([
      `sign-in-otp-${ADA}`,
    ])
    expect(rows('admin_auth_users')).toEqual([])
    const line = logged.find((entry) => entry[1] === ADMIN_LOG_EVENTS.CODE_UNLISTED)
    expect(line?.[2]).toEqual({ email: EVE, network: '203.0.113.8' })
  })

  test('an unlisted address gets no session, whatever code it sends', async () => {
    const { browser, rows } = hosted()
    const ada = browser()
    await ada.askCode(ADA)
    const wrong = ada.codeFor(ADA) === '000000' ? '111111' : '000000'
    const listedMiss = await ada.enterCode(ADA, wrong)
    const eve = browser()
    await eve.askCode(EVE)
    for (const code of ['000000', '123456', ada.codeFor(ADA)]) {
      const answer = await eve.enterCode(EVE, code)
      expectRefusal(answer, CODES.ADMIN_CODE_REFUSED)
      expect({ ...comparable(answer), body: null }).toEqual({ ...comparable(listedMiss), body: null })
      expect(answer.cookies).toEqual([])
    }
    expect(rows('admin_auth_users')).toEqual([])
    expect(rows('admin_auth_sessions')).toEqual([])
    expectRefusal(await eve.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
  })

  test('a right code for an unlisted address, were one ever stored, makes no account and no session', async () => {
    const { browser, db, rows } = hosted()
    const now = Date.now()
    db.raw
      .query(
        'INSERT INTO admin_auth_verifications (id, identifier, value, expires_at, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?5)',
      )
      .run('planted', `sign-in-otp-${EVE}`, `${await hashOf('424242')}:0`, now + 5 * MINUTE, now)
    const eve = browser()
    const answer = await eve.enterCode(EVE, '424242')
    expectRefusal(answer, CODES.ADMIN_CODE_REFUSED)
    expect(answer.cookies).toEqual([])
    expect(rows('admin_auth_users')).toEqual([])
    expect(rows('admin_auth_sessions')).toEqual([])
    expect(loggedEvents()).toContain(ADMIN_LOG_EVENTS.USER_UNLISTED)
  })

  test('an address taken off the list between the code and its use gets no account', async () => {
    const { browser, env, rows } = hosted()
    const grace = browser()
    await grace.askCode(GRACE)
    env.ADMIN_EMAILS = ADA
    const answer = await grace.enterCode(GRACE, grace.codeFor(GRACE))
    expectRefusal(answer, CODES.ADMIN_CODE_REFUSED)
    expect(answer.cookies).toEqual([])
    expect(rows('admin_auth_users')).toEqual([])
    expect(rows('admin_auth_sessions')).toEqual([])
  })

  test('an admin taken off the list between the code and its use gets no session', async () => {
    const { browser, env, rows } = hosted()
    const grace = browser()
    expect((await grace.signIn(GRACE)).status).toBe(200)
    await grace.call('POST', SIGN_OUT, {})
    expect(rows('admin_auth_users')).toHaveLength(1)
    expect(rows('admin_auth_sessions')).toEqual([])
    await grace.askCode(GRACE)
    env.ADMIN_EMAILS = ADA
    const answer = await grace.enterCode(GRACE, grace.codeFor(GRACE))
    expectRefusal(answer, CODES.ADMIN_CODE_REFUSED)
    expect(answer.cookies).toEqual([])
    expect(rows('admin_auth_sessions')).toEqual([])
    expect(loggedEvents()).toContain(ADMIN_LOG_EVENTS.SESSION_UNLISTED)
  })

  test('taking an address off the list ends its access at the next request, for good', async () => {
    const { browser, env, rows } = hosted()
    const grace = browser()
    const ada = browser()
    await grace.signIn(GRACE)
    await ada.signIn(ADA)
    expect((await grace.call('GET', SESSION)).status).toBe(200)
    env.ADMIN_EMAILS = ADA
    expectRefusal(await grace.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
    expect((await ada.call('GET', SESSION)).status).toBe(200)
    expect(rows('admin_auth_sessions')).toHaveLength(1)
    env.ADMIN_EMAILS = `${ADA} ${GRACE}`
    expectRefusal(await grace.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
    expect((await ada.call('GET', SESSION)).status).toBe(200)
  })

  for (const [name, list] of [
    ['empty', ''],
    ['missing', undefined],
    ['only separators', ' , ,\n'],
  ] as const) {
    test(`a list that is ${name} admits nobody`, async () => {
      const { browser, sent, rows } = hosted({ env: { ADMIN_EMAILS: list } })
      const ada = browser()
      const asked = await ada.askCode(ADA)
      expect(asked.status).toBe(200)
      expect(asked.body).toEqual({ success: true })
      expect(sent).toEqual([])
      expect(rows('admin_auth_verifications')).toEqual([])
      expectRefusal(await ada.enterCode(ADA, '000000'), CODES.ADMIN_CODE_REFUSED)
      expectRefusal(await ada.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
      expect(rows('admin_auth_users')).toEqual([])
    })
  }

  test('a session made while listed is refused once the list is empty', async () => {
    const { browser, env } = hosted()
    const ada = browser()
    await ada.signIn(ADA)
    env.ADMIN_EMAILS = ''
    expectRefusal(await ada.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
  })
})

describe('how many codes can be asked for', () => {
  test('codes for one address stop after five in fifteen minutes, listed or not, and the cap lifts', async () => {
    for (const email of [ADA, EVE]) {
      const { browser, sent } = await at(WINDOW_START)
      const statuses: number[] = []
      for (let asked = 0; asked <= DASHBOARD_CODES_PER_WINDOW + 1; asked += 1) {
        const answer = await browser().askCode(email)
        statuses.push(answer.status)
        if (answer.status !== 200) expectRefusal(answer, CODES.ADMIN_TOO_MANY_ATTEMPTS)
      }
      expect(statuses).toEqual([200, 200, 200, 200, 200, 429, 429])
      expect(sent).toHaveLength(email === ADA ? DASHBOARD_CODES_PER_WINDOW : 0)
      const capped = logged.filter((entry) => entry[1] === ADMIN_LOG_EVENTS.CODE_CAPPED)
      expect(capped.map((entry) => (entry[2] as { email: string }).email)).toEqual([email, email])
      logged = []
      later(MINUTE + 1000)
      expect((await browser().askCode(GRACE)).status).toBe(200)
      later(DASHBOARD_CODE_WINDOW_MS)
      expect((await browser().askCode(email)).status).toBe(200)
    }
  })

  test('a capped request stores no code and replaces none', async () => {
    const { browser, rows } = await at(WINDOW_START)
    for (let asked = 0; asked < DASHBOARD_CODES_PER_WINDOW; asked += 1) await browser().askCode(ADA)
    const before = rows('admin_auth_verifications')
    expectRefusal(await browser().askCode(ADA), CODES.ADMIN_TOO_MANY_ATTEMPTS)
    expect(rows('admin_auth_verifications')).toEqual(before)
    expect(loggedEvents()).toContain(ADMIN_LOG_EVENTS.CODE_CAPPED)
  })

  test('codes from one network stop after twenty in fifteen minutes, whatever the addresses', async () => {
    const { browser, sent } = await at(WINDOW_START)
    const office = browser('198.51.100.20')
    const statuses: number[] = []
    for (let asked = 0; asked < DASHBOARD_CODES_PER_NETWORK; asked += 1) {
      if (asked > 0 && asked % 5 === 0) later(MINUTE + 1000)
      statuses.push((await office.askCode(`someone-${asked}@elsewhere.test`)).status)
    }
    expect(statuses).toEqual(Array.from({ length: DASHBOARD_CODES_PER_NETWORK }, () => 200))
    later(MINUTE + 1000)
    expectRefusal(await office.askCode(ADA), CODES.ADMIN_TOO_MANY_ATTEMPTS)
    expect(sent).toEqual([])
    expect((await browser('198.51.100.21').askCode(ADA)).status).toBe(200)
    later(DASHBOARD_CODE_WINDOW_MS)
    expect((await office.askCode(ADA)).status).toBe(200)
  })

  test('beside the caps, one network address gets five code requests and ten code entries a minute', async () => {
    const { browser } = await at(WINDOW_START)
    const asks: number[] = []
    for (let asked = 0; asked < 7; asked += 1) {
      asks.push((await browser().askCode(`someone-${asked}@elsewhere.test`)).status)
    }
    expect(asks).toEqual([200, 200, 200, 200, 200, 429, 429])
    expect(logged.filter((entry) => entry[1] === ADMIN_LOG_EVENTS.CODE_CAPPED)).toEqual([])
    const entries: number[] = []
    for (let entered = 0; entered < 12; entered += 1) {
      entries.push((await browser().enterCode(`someone-${entered}@elsewhere.test`, '000000')).status)
    }
    expect(entries).toEqual([400, 400, 400, 400, 400, 400, 400, 400, 400, 400, 429, 429])
    const refused = await browser().enterCode(ADA, '000000')
    expectRefusal(refused, CODES.ADMIN_TOO_MANY_ATTEMPTS)
    later(MINUTE + 1000)
    expect((await browser().askCode(ADA)).status).toBe(200)
  })

  test('the counters live in the admin tables and old ones are removed', async () => {
    const { browser, rows } = await at(WINDOW_START)
    await browser('198.51.100.30').askCode(ADA)
    expect(rows('admin_auth_code_caps').map((row) => [row.id.split(':')[0], row.count])).toEqual([
      ['code-network', 1],
      ['code-email', 1],
    ])
    later(3 * DASHBOARD_CODE_WINDOW_MS)
    await browser('198.51.100.31').askCode(GRACE)
    expect(rows('admin_auth_code_caps')).toHaveLength(2)
    expect(JSON.stringify(rows('admin_auth_code_caps'))).not.toContain(ADA)
  })
})

describe('what a sign-in request must look like', () => {
  const REFUSED: [string, Record<string, string | null>][] = [
    ['another origin', { origin: 'https://evil.example' }],
    ['a lookalike origin', { origin: 'https://adm.example.test.evil.example' }],
    ['the API as its own origin', { origin: 'https://api-adm.example.test' }],
    ['an opaque origin', { origin: 'null' }],
    ['no origin at all', { origin: null }],
    ['a cross-site fetch', { 'sec-fetch-site': 'cross-site' }],
    ['no X-Requested-With', { [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: null }],
    ['another X-Requested-With', { [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: 'fetch' }],
  ]

  for (const [name, headers] of REFUSED) {
    test(`a change is refused with ${name}, sign-in included`, async () => {
      const { browser, sent, rows } = hosted()
      const ada = browser()
      expectRefusal(await ada.call('POST', SEND, { email: ADA }, headers), CODES.ADMIN_ORIGIN_REFUSED)
      expect(sent).toEqual([])
      expect(rows('admin_auth_verifications')).toEqual([])
      expect(rows('admin_auth_code_caps')).toEqual([])
      await ada.askCode(ADA)
      const entered = await ada.call('POST', VERIFY, { email: ADA, otp: ada.codeFor(ADA) }, headers)
      expectRefusal(entered, CODES.ADMIN_ORIGIN_REFUSED)
      expect(entered.cookies).toEqual([])
      expect((await ada.enterCode(ADA, ada.codeFor(ADA))).status).toBe(200)
      expectRefusal(await ada.call('POST', SIGN_OUT, {}, headers), CODES.ADMIN_ORIGIN_REFUSED)
      expect(rows('admin_auth_sessions')).toHaveLength(1)
      expect(loggedEvents()).toContain(ADMIN_LOG_EVENTS.ORIGIN_REFUSED)
    })
  }

  test('a read needs no X-Requested-With and no origin, but never a foreign one', async () => {
    const { browser } = hosted()
    const ada = browser()
    await ada.signIn(ADA)
    const bare = { origin: null, [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: null }
    expect((await ada.call('GET', SESSION, undefined, bare)).status).toBe(200)
    expect((await ada.call('GET', ADMIN_API_PATHS.HEALTH, undefined, bare)).status).toBe(200)
    const foreign: Record<string, string>[] = [
      { origin: 'https://evil.example' },
      { 'sec-fetch-site': 'cross-site' },
    ]
    for (const headers of foreign) {
      expectRefusal(await ada.call('GET', SESSION, undefined, headers), CODES.ADMIN_ORIGIN_REFUSED)
    }
  })

  test('a body that is not what the route takes is refused before anything is stored', async () => {
    const { browser, sent, rows } = hosted()
    const ada = browser()
    const big = JSON.stringify({ email: ADA, pad: 'x'.repeat(ADMIN_AUTH_BODY_MAX_BYTES) })
    const bodies: [unknown, Record<string, string | null>][] = [
      [{}, {}],
      [{ email: '' }, {}],
      [{ email: '   ' }, {}],
      [{ email: 7 }, {}],
      [{ email: [ADA] }, {}],
      [{ email: `${'a'.repeat(400)}@example.test` }, {}],
      [[ADA], {}],
      ['not json', {}],
      ['"ada@example.test"', {}],
      [big, {}],
      [{ email: ADA }, { 'content-type': 'text/plain' }],
      [{ email: ADA }, { 'content-type': 'application/x-www-form-urlencoded' }],
    ]
    for (const [body, headers] of bodies) {
      expectRefusal(await ada.call('POST', SEND, body, headers), CODES.ADMIN_BAD_REQUEST)
    }
    for (const body of [{}, { email: ADA }, { otp: '000000' }, { email: ADA, otp: 7 }, { email: ADA, otp: '' }]) {
      expectRefusal(await ada.call('POST', VERIFY, body), CODES.ADMIN_BAD_REQUEST)
    }
    expect(sent).toEqual([])
    expect(rows('admin_auth_verifications')).toEqual([])
    expect(rows('admin_auth_code_caps')).toEqual([])
  })

  test('nothing else of the sign-in library is served', async () => {
    const { browser, rows } = hosted()
    const ada = browser()
    await ada.signIn(ADA)
    const others: [string, string][] = [
      ['GET', '/auth/get-session'],
      ['GET', '/auth/list-sessions'],
      ['GET', '/auth/ok'],
      ['GET', '/auth/error'],
      ['POST', '/auth/sign-up/email'],
      ['POST', '/auth/sign-in/email'],
      ['POST', '/auth/sign-in/social'],
      ['POST', '/auth/change-email'],
      ['POST', '/auth/update-user'],
      ['POST', '/auth/delete-user'],
      ['POST', '/auth/revoke-sessions'],
      ['POST', '/auth/email-otp/verify-email'],
      ['POST', '/auth/email-otp/check-verification-otp'],
      ['POST', '/auth/email-otp/reset-password'],
      ['POST', '/auth/forget-password/email-otp'],
      ['GET', SEND],
      ['GET', VERIFY],
      ['GET', SIGN_OUT],
      ['POST', ADMIN_API_PATHS.AUTH],
    ]
    for (const [method, path] of others) {
      const body = method === 'POST' ? { email: EVE, name: 'Eve', password: 'a-long-password-1' } : undefined
      expectRefusal(await ada.call(method, path, body), CODES.ADMIN_NOT_FOUND)
    }
    expect(rows('admin_auth_users').map((user) => user.email)).toEqual([ADA])
    expect(rows('admin_auth_sessions')).toHaveLength(1)
  })
})

describe('the admin session', () => {
  test('the cookie is its own, host-only, secure, strict, http-only, for twelve hours', async () => {
    const { browser } = hosted()
    const done = await browser().signIn(ADA)
    expect(done.cookies).toHaveLength(1)
    const [cookie = ''] = done.cookies
    const [pair = '', ...attributes] = cookie.split('; ')
    expect(pair.startsWith(`${SESSION_COOKIE}=`)).toBe(true)
    expect(SESSION_COOKIE).toBe(`__Secure-${PRODUCT_SLUG}-admin.session_token`)
    expect(attributes.toSorted()).toEqual(
      [`Max-Age=${ADMIN_SESSION_SECONDS}`, 'Path=/', 'HttpOnly', 'Secure', 'SameSite=Strict'].toSorted(),
    )
    expect(cookie.toLowerCase()).not.toContain('domain')
    expect(ADMIN_SESSION_SECONDS).toBe(12 * 60 * 60)
    expect(ADMIN_SESSION_REFRESH_SECONDS).toBe(60 * 60)
  })

  test('on a local http address the cookie is the same without Secure', async () => {
    const { browser } = local()
    const ada = browser()
    await ada.askCode(ADA)
    const shown = await ada.call('GET', `${ADMIN_API_PATHS.SIGN_IN_DEV_CODE}?email=${ADA}`)
    const done = await ada.enterCode(ADA, shown.body.code)
    const [cookie = ''] = done.cookies
    const [pair = '', ...attributes] = cookie.split('; ')
    expect(pair.startsWith(`${PLAIN_SESSION_COOKIE}=`)).toBe(true)
    expect(attributes.toSorted()).toEqual(
      [`Max-Age=${ADMIN_SESSION_SECONDS}`, 'Path=/', 'HttpOnly', 'SameSite=Strict'].toSorted(),
    )
  })

  test('it ends twelve hours after it was last refreshed, and a request after an hour refreshes it', async () => {
    const { browser } = await at(WINDOW_START)
    const idle = browser()
    const busy = browser()
    await idle.signIn(ADA)
    await busy.signIn(GRACE)
    later(30 * MINUTE)
    const early = await busy.call('GET', SESSION)
    expect(early.status).toBe(200)
    expect(early.cookies).toEqual([])
    later(31 * MINUTE)
    const refreshed = await busy.call('GET', SESSION)
    expect(refreshed.status).toBe(200)
    expect(refreshed.cookies).toHaveLength(1)
    expect(refreshed.cookies[0]).toContain(`${SESSION_COOKIE}=`)
    expect(refreshed.cookies[0]).toContain(`Max-Age=${ADMIN_SESSION_SECONDS}`)
    later(11 * 60 * MINUTE + MINUTE)
    expectRefusal(await idle.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
    expect((await busy.call('GET', SESSION)).status).toBe(200)
    later(12 * 60 * MINUTE + MINUTE)
    expectRefusal(await busy.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
  })

  test('signing out ends the session and clears the cookie', async () => {
    const { browser, rows } = hosted()
    const ada = browser()
    await ada.signIn(ADA)
    const held = [...ada.jar].map(([name, value]) => `${name}=${value}`).join('; ')
    const out = await ada.call('POST', SIGN_OUT, {})
    expect(out.status).toBe(200)
    expect(out.body).toEqual({ success: true })
    expect(out.cookies.some((cookie) => cookie.startsWith(`${SESSION_COOKIE}=;`) && /max-age=0/i.test(cookie))).toBe(true)
    expect(rows('admin_auth_sessions')).toEqual([])
    expect(ada.jar.size).toBe(0)
    expectRefusal(await ada.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
    expectRefusal(await ada.call('GET', SESSION, undefined, { cookie: held }), CODES.ADMIN_SIGNED_OUT)
    const again = await ada.call('POST', SIGN_OUT, {})
    expect(again.status).toBe(200)
    expect(again.body).toEqual({ success: true })
  })

  test('a made-up or tampered cookie is no session', async () => {
    const { browser } = hosted()
    const ada = browser()
    await ada.signIn(ADA)
    const value = ada.jar.get(SESSION_COOKIE) ?? ''
    expect(value.length).toBeGreaterThan(20)
    const [token = ''] = decodeURIComponent(value).split('.')
    for (const cookie of [
      `${SESSION_COOKIE}=made-up`,
      `${SESSION_COOKIE}=${token}`,
      `${SESSION_COOKIE}=${encodeURIComponent(`${token}.AAAA`)}`,
      `${PLAIN_SESSION_COOKIE}=${value}`,
    ]) {
      expectRefusal(await browser().call('GET', SESSION, undefined, { cookie }), CODES.ADMIN_SIGNED_OUT)
    }
  })
})

describe('the admin and the product are two worlds', () => {
  const PRODUCT_APP = 'http://localhost:1111'
  const PRODUCT_API = 'http://localhost:2222'
  const SHARED_SECRET = 'one-secret-used-by-both-sides-on-purpose-0123456789'

  const both = (options: WorldOptions = {}) => {
    const admin = hosted({ ...options, env: { ADMIN_AUTH_SECRET: SHARED_SECRET, ...options.env } })
    const env: DashboardEnv = {
      AUTH_SECRET: SHARED_SECRET,
      APP_URL: PRODUCT_APP,
      API_URL: PRODUCT_API,
      DB: admin.db,
    }
    const store = d1DashboardStore(admin.db)
    const letters: DashboardSystemMail[] = []
    const ports: DashboardPorts = {
      ...dashboardPorts(),
      mail: async (letter) => {
        letters.push(letter)
        return { accepted: true, detail: '' }
      },
    }
    const auth = createDashboardAuth(env, store, ports)
    const app = dashboardGroupApp({
      store: () => store,
      ports: () => ports,
      auth: () => auth,
      platform: () => null,
    })
    const product = async (method: string, path: string, body?: unknown, cookie = '') => {
      const answer = await app.fetch(
        new Request(`${PRODUCT_API}${path}`, {
          method,
          headers: {
            origin: PRODUCT_APP,
            'cf-connecting-ip': '203.0.113.200',
            ...(body === undefined ? {} : { 'content-type': 'application/json' }),
            ...(cookie ? { cookie } : {}),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        }),
        env,
      )
      return answer
    }
    const productSignIn = async (email: string): Promise<string> => {
      await product('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
      const code = /\b(\d{6})\b/.exec(letters.at(-1)?.text ?? '')?.[1] ?? ''
      const done = await product('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp: code })
      expect(done.status).toBe(200)
      return done.headers.getSetCookie().map((cookie) => cookie.split(';')[0]).join('; ')
    }
    return { admin, product, productSignIn }
  }

  const PRODUCT_TABLES = [
    'auth_users',
    'auth_sessions',
    'auth_accounts',
    'auth_verifications',
    'auth_rate_limits',
    'dashboard_rows',
  ]
  const ADMIN_TABLES = [
    'admin_auth_users',
    'admin_auth_sessions',
    'admin_auth_accounts',
    'admin_auth_verifications',
    'admin_auth_rate_limits',
    'admin_auth_code_caps',
  ]

  test('the product session cookie means nothing to the admin API, under either name', async () => {
    const { admin, product, productSignIn } = both()
    const cookie = await productSignIn(ADA)
    expect(cookie).toContain(`${PRODUCT_SLUG}.session_token=`)
    expect((await product('GET', API_PATHS.DASHBOARD_ACCOUNT, undefined, cookie)).status).toBe(200)
    const value = cookie.split('session_token=')[1]?.split(';')[0] ?? ''
    for (const sent of [
      cookie,
      `${SESSION_COOKIE}=${value}`,
      `${PLAIN_SESSION_COOKIE}=${value}`,
      `${cookie}; ${SESSION_COOKIE}=${value}`,
    ]) {
      const answer = await admin.browser().call('GET', SESSION, undefined, { cookie: sent })
      expectRefusal(answer, CODES.ADMIN_SIGNED_OUT)
    }
    expect(admin.rows('admin_auth_users')).toEqual([])
    expect(admin.rows('admin_auth_sessions')).toEqual([])
  })

  test('the admin session cookie means nothing to the product API, under either name', async () => {
    const { admin, product } = both()
    const ada = admin.browser()
    await ada.signIn(ADA)
    const value = ada.jar.get(SESSION_COOKIE) ?? ''
    expect(value.length).toBeGreaterThan(20)
    for (const sent of [
      `${SESSION_COOKIE}=${value}`,
      `${PRODUCT_SLUG}.session_token=${value}`,
      `__Secure-${PRODUCT_SLUG}.session_token=${value}`,
    ]) {
      for (const path of [API_PATHS.DASHBOARD_ACCOUNT, API_PATHS.DASHBOARD_WORKSPACE]) {
        expect((await product('GET', path, undefined, sent)).status).toBe(401)
      }
    }
    expect(admin.rows('auth_users')).toEqual([])
    expect(admin.rows('auth_sessions')).toEqual([])
  })

  test('the whole admin sign-in writes nothing to the product tables', async () => {
    const { admin } = both()
    const ada = admin.browser()
    await ada.askCode(EVE)
    await ada.enterCode(ADA, '000000')
    await ada.signIn(ADA)
    await ada.call('GET', SESSION)
    await ada.call('POST', SIGN_OUT, {})
    for (const table of PRODUCT_TABLES) expect(admin.rows(table)).toEqual([])
    expect(admin.rows('admin_auth_users')).toHaveLength(1)
  })

  test('the whole admin sign-in works with the product tables gone, so it reads none of them', async () => {
    const { admin } = both()
    for (const table of PRODUCT_TABLES) admin.db.raw.exec(`DROP TABLE ${table}`)
    const ada = admin.browser()
    expect((await ada.askCode(EVE)).status).toBe(200)
    expect((await ada.signIn(ADA)).status).toBe(200)
    expect((await ada.call('GET', SESSION)).status).toBe(200)
    admin.env.ADMIN_EMAILS = GRACE
    expectRefusal(await ada.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
    const grace = admin.browser()
    expect((await grace.signIn(GRACE)).status).toBe(200)
    expect((await grace.call('POST', SIGN_OUT, {})).status).toBe(200)
  })

  test('the product sign-in writes nothing to the admin tables and works with them gone', async () => {
    const { admin, product, productSignIn } = both()
    const cookie = await productSignIn(ADA)
    for (const table of ADMIN_TABLES) expect(admin.rows(table)).toEqual([])
    for (const table of ADMIN_TABLES) admin.db.raw.exec(`DROP TABLE ${table}`)
    const other = await productSignIn(GRACE)
    expect((await product('GET', API_PATHS.DASHBOARD_ACCOUNT, undefined, other)).status).toBe(200)
    expect((await product('GET', API_PATHS.DASHBOARD_ACCOUNT, undefined, cookie)).status).toBe(200)
  })

  test('a product account for a listed address is not an admin, and an admin has no product account', async () => {
    const { admin, product, productSignIn } = both()
    await productSignIn(ADA)
    expect(admin.rows('auth_users').map((user) => user.email)).toEqual([ADA])
    expect(admin.rows('admin_auth_users')).toEqual([])
    const ada = admin.browser()
    expectRefusal(await ada.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
    await ada.signIn(GRACE)
    expect(admin.rows('admin_auth_users').map((user) => user.email)).toEqual([GRACE])
    expect(admin.rows('auth_users').map((user) => user.email)).toEqual([ADA])
    const value = ada.jar.get(SESSION_COOKIE) ?? ''
    expect((await product('GET', API_PATHS.DASHBOARD_ACCOUNT, undefined, `${SESSION_COOKIE}=${value}`)).status).toBe(401)
  })
})

describe('when sign-in is off or mail is not there', () => {
  const OFF: [string, WorldOptions['env']][] = [
    ['no secret', { ADMIN_AUTH_SECRET: undefined }],
    ['an empty secret', { ADMIN_AUTH_SECRET: '' }],
    ['a secret shorter than 32 characters', { ADMIN_AUTH_SECRET: 'a'.repeat(31) }],
    ['no API address', { ADMIN_API_URL: undefined }],
    ['an API address that is no address', { ADMIN_API_URL: 'not an address' }],
  ]

  for (const [name, env] of OFF) {
    test(`with ${name}, sign-in is off and says so, and the rest still answers`, async () => {
      const { browser, sent } = hosted({ env })
      const ada = browser()
      const options = await ada.call('GET', ADMIN_API_PATHS.SIGN_IN_OPTIONS)
      expect(options.status).toBe(200)
      expect(options.body).toEqual({ signIn: false, devCodes: false })
      expectRefusal(await ada.askCode(ADA), CODES.ADMIN_SIGN_IN_OFF)
      expectRefusal(await ada.enterCode(ADA, '000000'), CODES.ADMIN_SIGN_IN_OFF)
      expectRefusal(await ada.call('POST', SIGN_OUT, {}), CODES.ADMIN_SIGN_IN_OFF)
      expectRefusal(await ada.call('GET', SESSION), CODES.ADMIN_SIGN_IN_OFF)
      expect((await ada.call('GET', ADMIN_API_PATHS.HEALTH)).status).toBe(200)
      expect((await ada.call('GET', `${ADMIN_API_PATHS.SIGN_IN_DEV_CODE}?email=${ADA}`)).status).toBe(404)
      expect(sent).toEqual([])
    })
  }

  test('the product secret is not the admin secret', async () => {
    const env = { ADMIN_AUTH_SECRET: undefined, AUTH_SECRET: 'the-product-secret-that-is-long-enough-0123456789' }
    const { browser } = hosted({ env: env as WorldOptions['env'] })
    expectRefusal(await browser().askCode(ADA), CODES.ADMIN_SIGN_IN_OFF)
  })

  test('a secret of exactly 32 characters switches sign-in on', async () => {
    const { browser } = hosted({ env: { ADMIN_AUTH_SECRET: 'a'.repeat(32) } })
    const options = await browser().call('GET', ADMIN_API_PATHS.SIGN_IN_OPTIONS)
    expect(options.body).toEqual({ signIn: true, devCodes: false })
    expect((await browser().signIn(ADA)).status).toBe(200)
  })

  test('a code that could not be sent is an error, never a silent success', async () => {
    const { browser, rows } = hosted({ mail: 'failing' })
    const ada = browser()
    expectRefusal(await ada.askCode(ADA), CODES.ADMIN_MAIL_FAILED)
    expect(loggedEvents()).toContain(ADMIN_LOG_EVENTS.CODE_UNSENT)
    expect(rows('admin_auth_sessions')).toEqual([])
  })

  test('with no mail service on a public address no code is made and the page is told', async () => {
    for (const devCodes of ['on', 'off', undefined]) {
      const { browser, rows } = hosted({ mail: 'off', env: { AUTH_DEV_CODES: devCodes } })
      const ada = browser()
      const options = await ada.call('GET', ADMIN_API_PATHS.SIGN_IN_OPTIONS)
      expect(options.body).toEqual({ signIn: false, devCodes: false })
      expectRefusal(await ada.askCode(ADA), CODES.ADMIN_MAIL_OFF)
      expectRefusal(await ada.askCode(EVE), CODES.ADMIN_MAIL_OFF)
      expect(rows('admin_auth_verifications')).toEqual([])
      expect(rows('admin_auth_code_caps')).toEqual([])
      const shown = await ada.call('GET', `${ADMIN_API_PATHS.SIGN_IN_DEV_CODE}?email=${ADA}`)
      expect(shown.status).toBe(404)
      expect(shown.body).toEqual({ code: null })
    }
  })
})

describe('local development', () => {
  test('with the switch on, a local address and no mail service, the page is shown the code', async () => {
    const { browser, sent } = local()
    const ada = browser()
    const options = await ada.call('GET', ADMIN_API_PATHS.SIGN_IN_OPTIONS)
    expect(options.body).toEqual({ signIn: true, devCodes: true })
    expect((await ada.askCode(' Ada@Example.test')).status).toBe(200)
    const shown = await ada.call('GET', `${ADMIN_API_PATHS.SIGN_IN_DEV_CODE}?email=${encodeURIComponent('ADA@example.test ')}`)
    expect(shown.status).toBe(200)
    expect(shown.body.code).toMatch(/^\d{6}$/)
    expect(sent).toEqual([])
    expect(loggedEvents()).toContain(ADMIN_LOG_EVENTS.CODE_LOCAL)
    const done = await ada.enterCode(ADA, shown.body.code)
    expect(done.status).toBe(200)
    expect((await ada.call('GET', SESSION)).body).toEqual({ email: ADA, name: 'ada' })
  })

  test('an unlisted address is shown no code, locally too', async () => {
    const { browser } = local()
    const eve = browser()
    expect((await eve.askCode(EVE)).status).toBe(200)
    const shown = await eve.call('GET', `${ADMIN_API_PATHS.SIGN_IN_DEV_CODE}?email=${EVE}`)
    expect(shown.status).toBe(404)
    expect(shown.body).toEqual({ code: null })
  })

  test('the code is shown only while every condition holds', async () => {
    const off: WorldOptions[] = [
      { env: { AUTH_DEV_CODES: 'off' } },
      { env: { AUTH_DEV_CODES: undefined } },
      { env: { AUTH_DEV_CODES: 'ON' } },
      { env: { AUTH_DEV_CODES: 'true' } },
      { host: 'http://admin-api.internal.test:4444' },
      { host: 'http://localhost.evil.test:4444' },
    ]
    for (const options of off) {
      const { browser } = local(options)
      const ada = browser()
      const told = await ada.call('GET', ADMIN_API_PATHS.SIGN_IN_OPTIONS)
      expect(told.body).toEqual({ signIn: false, devCodes: false })
      expectRefusal(await ada.askCode(ADA), CODES.ADMIN_MAIL_OFF)
      const shown = await ada.call('GET', `${ADMIN_API_PATHS.SIGN_IN_DEV_CODE}?email=${ADA}`)
      expect(shown.status).toBe(404)
    }
    const { browser, sent } = local({ mail: 'on' })
    const ada = browser()
    expect((await ada.call('GET', ADMIN_API_PATHS.SIGN_IN_OPTIONS)).body).toEqual({
      signIn: true,
      devCodes: false,
    })
    expect((await ada.askCode(ADA)).status).toBe(200)
    expect(sent).toHaveLength(1)
    expect((await ada.call('GET', `${ADMIN_API_PATHS.SIGN_IN_DEV_CODE}?email=${ADA}`)).status).toBe(404)
  })

  test('a local run still asks for the panel origin and X-Requested-With on a change', async () => {
    const { browser } = local()
    const ada = browser()
    expect(LOCAL_API).toBe(LOCAL.ADMIN_API_URL ?? '')
    for (const headers of [
      { origin: 'http://localhost:1111' },
      { origin: null },
      { [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: null },
    ]) {
      expectRefusal(await ada.call('POST', SEND, { email: ADA }, headers), CODES.ADMIN_ORIGIN_REFUSED)
    }
  })
})

describe('what an admin is told when something is refused', () => {
  const catalog = JSON.parse(
    readFileSync(join(import.meta.dir, '../../../packages/messages/messages/en.json'), 'utf8'),
  ) as Record<string, unknown>

  const messageAt = (key: string): unknown =>
    key.split('.').reduce<unknown>(
      (node, part) => (node && typeof node === 'object' ? Reflect.get(node, part) : undefined),
      catalog,
    )

  test('every refusal has a status, a type, a sentence and a message key the catalog holds', () => {
    const codes = valuesOf(ADMIN_ERROR_CODES)
    expect(Object.keys(ADMIN_ERROR_DETAILS).toSorted()).toEqual([...codes].toSorted())
    const keys = new Set<string>()
    for (const code of codes) {
      const detail = ADMIN_ERROR_DETAILS[code]
      expect(detail.status).toBeGreaterThanOrEqual(400)
      expect(detail.message.length).toBeGreaterThan(10)
      expect(detail.messageKey.startsWith('errors.admin.')).toBe(true)
      const copy = messageAt(detail.messageKey)
      expect(typeof copy).toBe('string')
      expect(String(copy).length).toBeGreaterThan(10)
      expect(`${detail.message}${String(copy)}`).not.toMatch(/[—–]/)
      keys.add(detail.messageKey)
    }
    expect(keys.size).toBe(codes.length)
    expect(Object.keys(messageAt('errors.admin') as object).toSorted()).toEqual(
      [...keys].map((key) => key.slice('errors.admin.'.length)).toSorted(),
    )
  })

  test('the two Access refusals keep the statuses and codes the panel and the smoke check read', () => {
    expect(ADMIN_ERROR_DETAILS[CODES.ADMIN_ACCESS_REQUIRED].status).toBe(403)
    expect(ADMIN_ERROR_DETAILS[CODES.ADMIN_ACCESS_UNAVAILABLE].status).toBe(503)
    expect(CODES.ADMIN_ACCESS_REQUIRED).toBe('ADMIN_ACCESS_REQUIRED')
    expect(CODES.ADMIN_ACCESS_UNAVAILABLE).toBe('ADMIN_ACCESS_UNAVAILABLE')
    expect(CODES.ADMIN_SIGNED_OUT).toBe('admin_signed_out')
    expect(ADMIN_ERROR_DETAILS[CODES.ADMIN_SIGNED_OUT].status).toBe(401)
  })
})
