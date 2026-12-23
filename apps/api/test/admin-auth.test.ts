import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import {
  ADMIN_AUTH_BODY_MAX_BYTES,
  ADMIN_CODE_ANSWER_FLOOR_MS,
  ADMIN_CODES_PER_ADDRESS_PER_DAY,
  ADMIN_GUESSES_PER_ADDRESS,
  ADMIN_GUESSES_PER_ADDRESS_PER_DAY,
  ADMIN_GUESSES_PER_NETWORK,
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
import { DAY_MS } from '#api/constants/generals'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import { valuesOf } from '#api/constants/sets'
import { forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { adminAuthSchema } from '#api/db/admin-auth-schema'
import { isAdminAccount } from '#api/lib/admin/accounts'
import { adminAuthSettings } from '#api/lib/admin/auth'
import { adminAnswerWait } from '#api/lib/admin/auth-throttle'
import { adminEmailOf } from '#api/lib/admin/emails'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv, DashboardPorts, DashboardSystemMail } from '#api/types/interfaces/dashboard'
import type { AdminDatabase } from '#api/types/types/admin'
import type { BetterAuthOptions, DBAdapter } from 'better-auth'
import { drizzle } from 'drizzle-orm/d1'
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

describe('who is an admin', () => {
  const NOT_ADMINS: [string, (world: ReturnType<typeof hosted>) => string][] = [
    ['with no account', () => EVE],
    [
      'whose account has the flag off',
      (world) => {
        world.account(EVE, { admin: false })
        return EVE
      },
    ],
    [
      'whose account has the flag on but no verified email',
      (world) => {
        world.account(EVE, { verified: false })
        return EVE
      },
    ],
    [
      'whose flag was switched off',
      (world) => {
        world.revoke(GRACE)
        return GRACE
      },
    ],
    [
      'whose account was deleted',
      (world) => {
        world.forget(GRACE)
        return GRACE
      },
    ],
  ]

  test('an address is compared trimmed and in lowercase', () => {
    expect(adminEmailOf('  Ada@Example.TEST \n')).toBe('ada@example.test')
    expect(adminEmailOf('')).toBe('')
  })

  test('the rule itself: this exact address, the flag on, a verified email, and never an empty address', async () => {
    const { db, account } = hosted()
    account(EVE, { admin: false })
    account('unverified@example.test', { verified: false })
    const database: AdminDatabase = drizzle(db as never, { schema: adminAuthSchema })
    expect(await isAdminAccount(database, ADA)).toBe(true)
    expect(await isAdminAccount(database, '  ADA@Example.TEST ')).toBe(true)
    expect(await isAdminAccount(database, EVE)).toBe(false)
    expect(await isAdminAccount(database, 'unverified@example.test')).toBe(false)
    expect(await isAdminAccount(database, 'nobody@example.test')).toBe(false)
    expect(await isAdminAccount(database, 'ada@example.tes')).toBe(false)
    expect(await isAdminAccount(database, '%')).toBe(false)
    expect(await isAdminAccount(database, 'ad_@example.test')).toBe(false)
    expect(await isAdminAccount(database, 'ada@example.t%')).toBe(false)
    expect(await isAdminAccount(database, '')).toBe(false)
    expect(await isAdminAccount(database, '   ')).toBe(false)
  })

  for (const [name, made] of NOT_ADMINS) {
    test(`an address ${name} gets the answer an admin gets, no mail, no stored code, and a log line`, async () => {
      const world = hosted()
      const address = made(world)
      const { browser, sent, rows } = world
      const admin = await browser('203.0.113.7').askCode(ADA)
      const other = await browser('203.0.113.8').askCode(address)
      expect(other.status).toBe(200)
      expect(comparable(other)).toEqual(comparable(admin))
      expect(sent.map((letter) => letter.to)).toEqual([ADA])
      expect(rows('admin_auth_verifications').map((row) => row.identifier)).toEqual([
        `sign-in-otp-${ADA}`,
      ])
      expect(rows('admin_auth_users')).toEqual([])
      const line = logged.find((entry) => entry[1] === ADMIN_LOG_EVENTS.CODE_NOT_ADMIN)
      expect(line?.[2]).toEqual({ email: address, network: '203.0.113.8' })
    })

    test(`an address ${name} gets no session, whatever code it sends, even a right one were it stored`, async () => {
      const world = hosted()
      const address = made(world)
      const { browser, db, rows } = world
      const ada = browser()
      await ada.askCode(ADA)
      const wrong = ada.codeFor(ADA) === '000000' ? '111111' : '000000'
      const adminMiss = await ada.enterCode(ADA, wrong)
      const other = browser()
      await other.askCode(address)
      for (const code of ['000000', '123456', ada.codeFor(ADA)]) {
        const answer = await other.enterCode(address, code)
        expectRefusal(answer, CODES.ADMIN_CODE_REFUSED)
        expect({ ...comparable(answer), body: null }).toEqual({ ...comparable(adminMiss), body: null })
        expect(answer.cookies).toEqual([])
      }
      const now = Date.now()
      db.raw
        .query(
          'INSERT INTO admin_auth_verifications (id, identifier, value, expires_at, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?5)',
        )
        .run('planted', `sign-in-otp-${address}`, `${await hashOf('424242')}:0`, now + 5 * MINUTE, now)
      const planted = await browser().enterCode(address, '424242')
      expectRefusal(planted, CODES.ADMIN_CODE_REFUSED)
      expect(planted.cookies).toEqual([])
      expect(rows('admin_auth_users')).toEqual([])
      expect(rows('admin_auth_sessions')).toEqual([])
      expect(loggedEvents()).toContain(ADMIN_LOG_EVENTS.USER_NOT_ADMIN)
      expectRefusal(await other.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
    })
  }

  const LOSSES: [string, (world: ReturnType<typeof hosted>) => void][] = [
    ['has the flag switched off', (world) => world.revoke(GRACE)],
    ['is deleted', (world) => world.forget(GRACE)],
    [
      'loses its verified email',
      (world) => {
        world.db.raw.query('UPDATE auth_users SET email_verified = 0 WHERE email = ?1').run(GRACE)
      },
    ],
    [
      'changes its email, which switches the flag off',
      (world) => {
        world.db.raw.query('UPDATE auth_users SET email = ?1 WHERE email = ?2').run('grace@moved.test', GRACE)
      },
    ],
  ]

  for (const [name, lose] of LOSSES) {
    test(`an account that ${name} between the code and its use gets no admin account`, async () => {
      const world = hosted()
      const { browser, rows } = world
      const grace = browser()
      await grace.askCode(GRACE)
      lose(world)
      const answer = await grace.enterCode(GRACE, grace.codeFor(GRACE))
      expectRefusal(answer, CODES.ADMIN_CODE_REFUSED)
      expect(answer.cookies).toEqual([])
      expect(rows('admin_auth_users')).toEqual([])
      expect(rows('admin_auth_sessions')).toEqual([])
    })

    test(`an admin whose account ${name} between the code and its use gets no session`, async () => {
      const world = hosted()
      const { browser, rows } = world
      const grace = browser()
      expect((await grace.signIn(GRACE)).status).toBe(200)
      await grace.call('POST', SIGN_OUT, {})
      expect(rows('admin_auth_users')).toHaveLength(1)
      expect(rows('admin_auth_sessions')).toEqual([])
      await grace.askCode(GRACE)
      lose(world)
      const answer = await grace.enterCode(GRACE, grace.codeFor(GRACE))
      expectRefusal(answer, CODES.ADMIN_CODE_REFUSED)
      expect(answer.cookies).toEqual([])
      expect(rows('admin_auth_sessions')).toEqual([])
      expect(loggedEvents()).toContain(ADMIN_LOG_EVENTS.SESSION_NOT_ADMIN)
    })

    test(`an admin whose account ${name} while signed in is out at the next request`, async () => {
      const world = hosted()
      const { browser, rows } = world
      const grace = browser()
      const ada = browser()
      await grace.signIn(GRACE)
      await ada.signIn(ADA)
      expect((await grace.call('GET', SESSION)).status).toBe(200)
      lose(world)
      expectRefusal(await grace.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
      expect((await ada.call('GET', SESSION)).status).toBe(200)
      expect(rows('admin_auth_sessions')).toHaveLength(1)
    })
  }

  test('a flag given back does not bring the old session back', async () => {
    const { browser, revoke, grant } = hosted()
    const grace = browser()
    await grace.signIn(GRACE)
    revoke(GRACE)
    expectRefusal(await grace.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
    grant(GRACE)
    expectRefusal(await grace.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
    expect((await grace.signIn(GRACE)).status).toBe(200)
    expect((await grace.call('GET', SESSION)).status).toBe(200)
  })

  test('the flag is read from the product account, not from the admin tables', async () => {
    const { browser, db, rows, sent, revoke } = hosted()
    await browser().signIn(GRACE)
    expect(rows('admin_auth_users').map((user) => user.email)).toEqual([GRACE])
    expect(Object.keys(rows('admin_auth_users')[0])).not.toContain('admin')
    revoke(GRACE)
    db.raw.exec('UPDATE admin_auth_users SET email_verified = 1')
    expect(sent).toHaveLength(1)
    expect((await browser().askCode(GRACE)).status).toBe(200)
    expect(sent).toHaveLength(1)
  })

  test('of two accounts that differ only in capitals, only the lowercase one counts', async () => {
    const mixed = hosted({ admins: [] })
    mixed.account(ADA, { admin: false })
    mixed.account('Ada@Example.test')
    const asked = await mixed.browser().askCode('Ada@Example.test')
    expect(asked.status).toBe(200)
    expect(mixed.sent).toEqual([])
    expect(mixed.rows('admin_auth_verifications')).toEqual([])

    const lower = hosted({ admins: [] })
    lower.account('Ada@Example.test', { admin: false })
    lower.account(ADA)
    const ada = lower.browser()
    expect((await ada.signIn('Ada@Example.test')).status).toBe(200)
    expect((await ada.call('GET', SESSION)).body).toEqual({ email: ADA, name: 'ada' })
  })

  test('with no admin account nobody gets in', async () => {
    const { browser, sent, rows, account } = hosted({ admins: [] })
    account(ADA, { admin: false })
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

  test('an admin and anyone else are answered no sooner than the same moment', async () => {
    const { browser, waits } = await at(WINDOW_START)
    expect((await browser().askCode(ADA)).status).toBe(200)
    expect((await browser().askCode(EVE)).status).toBe(200)
    expect(waits).toEqual([ADMIN_CODE_ANSWER_FLOOR_MS, ADMIN_CODE_ANSWER_FLOOR_MS])
    expect(ADMIN_CODE_ANSWER_FLOOR_MS).toBe(500)
  })

  test('the time the work took is taken off the wait, and slow work waits no longer', () => {
    expect(adminAnswerWait(1000, 1000)).toBe(500)
    expect(adminAnswerWait(1000, 1120)).toBe(380)
    expect(adminAnswerWait(1000, 1500)).toBe(0)
    expect(adminAnswerWait(1000, 4000)).toBe(0)
  })

  test('an address that is not one is refused at once, with no code and no wait', async () => {
    const { browser, sent, waits } = hosted()
    for (const email of ['name@mail.co/', 'ada@', 'ada@example', 'a b@example.test', 'ada@@example.test']) {
      expectRefusal(await browser().call('POST', SEND, { email }), CODES.ADMIN_BAD_REQUEST)
    }
    expect([sent, waits]).toEqual([[], []])
  })

  test('a refusal does not wait', async () => {
    const { browser, waits } = hosted({ mail: 'off' })
    expectRefusal(await browser().askCode(ADA), CODES.ADMIN_MAIL_OFF)
    expectRefusal(await browser().call('POST', SEND, {}), CODES.ADMIN_BAD_REQUEST)
    expect(waits).toEqual([])
  })

  test('before the answer an admin costs the database what anyone else does, and the code is made after it', async () => {
    for (const world of [hosted({ holds: true }), local({ mail: 'on', holds: true })]) {
      const statements: string[] = []
      const answered: number[] = []
      const prepare = world.db.prepare
      spyOn(world.db, 'prepare').mockImplementation((sql: string) => {
        statements.push(sql)
        return prepare(sql)
      })
      spyOn(world.waits, 'push').mockImplementation(() => answered.push(statements.length))
      const asked = async (email: string) => {
        statements.length = 0
        answered.length = 0
        const answer = await world.browser().askCode(email)
        return { answer, before: statements.slice(0, answered[0]), all: [...statements] }
      }
      const other = await asked(EVE)
      const admin = await asked(ADA)
      expect(world.rows('admin_auth_verifications')).toEqual([])
      expect(world.sent).toEqual([])
      expect(world.background).toHaveLength(1)
      expect(comparable(admin.answer)).toEqual(comparable(other.answer))
      expect(admin.before.length).toBeGreaterThan(3)
      expect(admin.before).toEqual(other.before)
      expect(admin.all).toEqual(admin.before)
      expect(other.all).toEqual(other.before)
      await world.settle()
      expect(statements.length).toBeGreaterThan(admin.before.length)
      expect(world.rows('admin_auth_verifications')).toHaveLength(1)
      expect(world.sent.map((letter) => letter.to)).toEqual([ADA])
    }
  })

  test('an admin whose flag goes off between the answer and the code gets no code, and that is no error', async () => {
    const world = hosted({ holds: true })
    expect((await world.browser().askCode(GRACE)).status).toBe(200)
    world.revoke(GRACE)
    await world.settle()
    expect(world.rows('admin_auth_verifications')).toEqual([])
    expect(world.sent).toEqual([])
    expect(loggedEvents()).toContain(ADMIN_LOG_EVENTS.CODE_NOT_ADMIN)
    expect(loggedEvents()).not.toContain(ADMIN_LOG_EVENTS.CODE_UNMADE)
  })
})

describe('guessing a code', () => {
  const wrongFor = (right: string, index: number): string =>
    String((Number(right) + 1 + index) % 1_000_000).padStart(6, '0')

  test('two hundred guesses at once are compared ten times at most, and then the right code in a second burst signs nobody in', async () => {
    const { browser, rows } = await at(WINDOW_START)
    const eve = browser('198.51.100.40')
    await eve.askCode(ADA)
    const right = eve.codeFor(ADA)
    const first = await Promise.all(
      Array.from({ length: 200 }, (_, index) => eve.enterCode(ADA, wrongFor(right, index))),
    )
    const compared = first.filter((answer) => codeOf(answer) === CODES.ADMIN_CODE_REFUSED)
    const capped = first.filter((answer) => codeOf(answer) === CODES.ADMIN_TOO_MANY_ATTEMPTS)
    expect(compared.length).toBeGreaterThan(0)
    expect(compared.length).toBeLessThanOrEqual(ADMIN_GUESSES_PER_ADDRESS)
    expect(compared.length + capped.length).toBe(200)
    expect(capped.every((answer) => answer.status === 429)).toBe(true)
    const second = await Promise.all([
      ...Array.from({ length: 99 }, (_, index) => eve.enterCode(ADA, wrongFor(right, 500 + index))),
      eve.enterCode(ADA, right),
      ...Array.from({ length: 100 }, (_, index) => eve.enterCode(ADA, wrongFor(right, 700 + index))),
    ])
    expect(second.map((answer) => codeOf(answer))).toEqual(
      Array.from({ length: 200 }, () => CODES.ADMIN_TOO_MANY_ATTEMPTS),
    )
    expect([...first, ...second].flatMap((answer) => answer.cookies)).toEqual([])
    expect(rows('admin_auth_sessions')).toEqual([])
    const counts = rows('admin_auth_code_caps')
    expect(counts.find((row) => row.id.startsWith('guess-network:'))?.count).toBe(400)
    expect(counts.find((row) => row.id.startsWith('guess-email:'))?.count).toBe(ADMIN_GUESSES_PER_NETWORK)
    later(MINUTE + 1000)
    expectRefusal(await browser('198.51.100.41').enterCode(ADA, right), CODES.ADMIN_TOO_MANY_ATTEMPTS)
    expect(loggedEvents()).toContain(ADMIN_LOG_EVENTS.GUESS_CAPPED)
    expect(ADMIN_GUESSES_PER_ADDRESS).toBe(10)
  })

  test('the cap holds over many bursts and many codes, and lifts with the window', async () => {
    const { browser, rows } = await at(WINDOW_START)
    const eve = browser('198.51.100.42')
    let compared = 0
    for (let round = 0; round < 4; round += 1) {
      later(MINUTE + 1000)
      await browser().askCode(ADA)
      const right = eve.codeFor(ADA)
      const answers = await Promise.all(
        Array.from({ length: 100 }, (_, index) => eve.enterCode(ADA, wrongFor(right, index))),
      )
      compared += answers.filter((answer) => codeOf(answer) === CODES.ADMIN_CODE_REFUSED).length
    }
    expect(compared).toBeLessThanOrEqual(ADMIN_GUESSES_PER_ADDRESS)
    expect(rows('admin_auth_sessions')).toEqual([])
    later(DASHBOARD_CODE_WINDOW_MS)
    const ada = browser('198.51.100.43')
    expect((await ada.signIn(ADA)).status).toBe(200)
  })

  test('one network is capped over every address it tries', async () => {
    const { browser } = await at(WINDOW_START)
    const eve = browser('198.51.100.44')
    const answers = await Promise.all(
      Array.from({ length: 60 }, (_, index) => eve.enterCode(`someone-${index}@elsewhere.test`, '000000')),
    )
    const compared = answers.filter((answer) => codeOf(answer) === CODES.ADMIN_CODE_REFUSED)
    const capped = answers.filter((answer) => codeOf(answer) === CODES.ADMIN_TOO_MANY_ATTEMPTS)
    expect(compared.length).toBeLessThanOrEqual(ADMIN_GUESSES_PER_NETWORK)
    expect(capped.length).toBeGreaterThanOrEqual(60 - ADMIN_GUESSES_PER_NETWORK)
    expect(compared.length + capped.length).toBe(60)
    expect(ADMIN_GUESSES_PER_NETWORK).toBe(30)
    const lines = logged.filter((entry) => entry[1] === ADMIN_LOG_EVENTS.GUESS_CAPPED)
    expect(lines.map((entry) => entry[2])).toEqual([
      expect.objectContaining({ cap: 'guess-network', limit: 30, network: '198.51.100.44' }),
    ])
    expect(console.error).toHaveBeenCalledWith('[admin]', ADMIN_LOG_EVENTS.GUESS_CAPPED, lines[0]?.[2])
    later(MINUTE + 1000)
    const elsewhere = await browser('198.51.100.45').enterCode('someone-new@elsewhere.test', '000000')
    expectRefusal(elsewhere, CODES.ADMIN_CODE_REFUSED)
  })

  test('one IPv6 /64 is one network, however its addresses are written', async () => {
    const { browser, rows } = await at(WINDOW_START)
    const answers = await Promise.all(
      Array.from({ length: 60 }, (_, index) =>
        browser(`2001:db8::${(index + 1).toString(16)}:1`).enterCode(`someone-${index}@elsewhere.test`, '000000'),
      ),
    )
    const compared = answers.filter((answer) => codeOf(answer) === CODES.ADMIN_CODE_REFUSED)
    const capped = answers.filter((answer) => codeOf(answer) === CODES.ADMIN_TOO_MANY_ATTEMPTS)
    expect(compared.length).toBeLessThanOrEqual(ADMIN_GUESSES_PER_NETWORK)
    expect(capped.length).toBeGreaterThanOrEqual(60 - ADMIN_GUESSES_PER_NETWORK)
    const networks = rows('admin_auth_code_caps').filter((row) => row.id.startsWith('guess-network:'))
    expect(networks).toHaveLength(1)
    expect(networks[0].id.startsWith('guess-network:2001:db8:0:0::/64:')).toBe(true)
    expect(networks[0].count).toBe(60)
    const lines = logged.filter((entry) => entry[1] === ADMIN_LOG_EVENTS.GUESS_CAPPED)
    expect(lines.map((entry) => entry[2])).toEqual([
      expect.objectContaining({ cap: 'guess-network', network: '2001:db8:0:0::/64' }),
    ])
    later(MINUTE + 1000)
    const mapped = await browser('::ffff:198.51.100.46').enterCode('someone-new@elsewhere.test', '000000')
    expectRefusal(mapped, CODES.ADMIN_CODE_REFUSED)
    const next = await browser('2001:db8:0:1::1').enterCode('someone-else@elsewhere.test', '000000')
    expectRefusal(next, CODES.ADMIN_CODE_REFUSED)
    expect(rows('admin_auth_code_caps').map((row) => row.id)).toContainEqual(
      expect.stringMatching(/^guess-network:198\.51\.100\.46:/),
    )
  })

  test('an address gets thirty compared guesses a day, then none until the next day, and that is logged once as an error', async () => {
    const { browser } = await at(WINDOW_START)
    const eve = browser('198.51.100.60')
    const statuses: number[] = []
    for (let window = 0; window < 4; window += 1) {
      for (let round = 0; round < 2; round += 1) {
        await browser().askCode(ADA)
        const right = eve.codeFor(ADA)
        for (let miss = 0; miss < 5; miss += 1) {
          statuses.push((await eve.enterCode(ADA, wrongFor(right, miss))).status)
        }
        later(MINUTE + 1000)
      }
      later(DASHBOARD_CODE_WINDOW_MS)
    }
    expect(statuses.filter((status) => status === 400)).toHaveLength(ADMIN_GUESSES_PER_ADDRESS_PER_DAY)
    expect(statuses.slice(ADMIN_GUESSES_PER_ADDRESS_PER_DAY)).toEqual(Array.from({ length: 10 }, () => 429))
    expect(ADMIN_GUESSES_PER_ADDRESS_PER_DAY).toBe(30)
    const ada = browser('198.51.100.61')
    await ada.askCode(ADA)
    expectRefusal(await ada.enterCode(ADA, ada.codeFor(ADA)), CODES.ADMIN_TOO_MANY_ATTEMPTS)
    const lines = logged.filter((entry) => entry[1] === ADMIN_LOG_EVENTS.GUESS_CAPPED)
    expect(lines.map((entry) => entry[2])).toEqual([
      { cap: 'day-guess-email', limit: 30, email: ADA, network: '198.51.100.60' },
    ])
    expect(console.error).toHaveBeenCalledWith('[admin]', ADMIN_LOG_EVENTS.GUESS_CAPPED, lines[0]?.[2])
    later(DAY_MS)
    expect((await ada.signIn(ADA)).status).toBe(200)
  })

  test('an admin who mistypes a few times still gets in', async () => {
    const { browser } = hosted()
    const ada = browser()
    await ada.askCode(ADA)
    const right = ada.codeFor(ADA)
    for (let miss = 0; miss < 3; miss += 1) await ada.enterCode(ADA, wrongFor(right, miss))
    expect((await ada.enterCode(ADA, right)).status).toBe(200)
  })

  test('asking again makes the first code useless', async () => {
    const { browser, rows } = hosted()
    const ada = browser()
    await ada.askCode(ADA)
    const first = ada.codeFor(ADA)
    await ada.askCode(ADA)
    const second = ada.codeFor(ADA)
    expect(rows('admin_auth_verifications')).toHaveLength(1)
    if (first !== second) {
      expectRefusal(await browser().enterCode(ADA, first), CODES.ADMIN_CODE_REFUSED)
    }
    expect((await ada.enterCode(ADA, second)).status).toBe(200)
    await ada.call('POST', SIGN_OUT, {})
    expectRefusal(await browser().enterCode(ADA, first), CODES.ADMIN_CODE_REFUSED)
    expectRefusal(await browser().enterCode(ADA, second), CODES.ADMIN_CODE_REFUSED)
    expect(rows('admin_auth_sessions')).toEqual([])
  })

  test('five wrong guesses burn the newest code, and no older code takes its place', async () => {
    const { browser, rows } = hosted()
    const ada = browser()
    await ada.askCode(ADA)
    const first = ada.codeFor(ADA)
    await ada.askCode(ADA)
    const second = ada.codeFor(ADA)
    const misses = Array.from({ length: 10 }, (_, index) => String(index).repeat(6))
      .filter((code) => code !== first && code !== second)
      .slice(0, 5)
    for (const miss of misses) expectRefusal(await ada.enterCode(ADA, miss), CODES.ADMIN_CODE_REFUSED)
    expectRefusal(await ada.enterCode(ADA, second), CODES.ADMIN_CODE_REFUSED)
    expect(rows('admin_auth_verifications')).toEqual([])
    expectRefusal(await ada.enterCode(ADA, first), CODES.ADMIN_CODE_REFUSED)
    expect(rows('admin_auth_sessions')).toEqual([])
  })

  test('the right code sent five times at once signs in once', async () => {
    const { browser, rows } = hosted()
    const ada = browser()
    await ada.askCode(ADA)
    const right = ada.codeFor(ADA)
    const answers = await Promise.all(
      Array.from({ length: 5 }, () => browser().enterCode(ADA, right)),
    )
    expect(answers.filter((answer) => answer.status === 200)).toHaveLength(1)
    for (const answer of answers.filter((entry) => entry.status !== 200)) {
      expectRefusal(answer, CODES.ADMIN_CODE_REFUSED)
      expect(answer.cookies).toEqual([])
    }
    expect(rows('admin_auth_sessions')).toHaveLength(1)
    expect(rows('admin_auth_verifications')).toEqual([])
  })

  test('asking for someone who is not an admin leaves no code behind either', async () => {
    const { browser, rows, revoke } = hosted()
    const grace = browser()
    await grace.askCode(GRACE)
    const held = grace.codeFor(GRACE)
    expect(rows('admin_auth_verifications')).toHaveLength(1)
    revoke(GRACE)
    await browser().askCode(GRACE)
    expect(rows('admin_auth_verifications')).toEqual([])
    expectRefusal(await grace.enterCode(GRACE, held), CODES.ADMIN_CODE_REFUSED)
  })

  test('codes asked for at the same moment stay within the cap and leave one live code', async () => {
    const { browser, sent, rows } = await at(WINDOW_START)
    const answers = await Promise.all(Array.from({ length: 12 }, () => browser().askCode(ADA)))
    const accepted = answers.filter((answer) => answer.status === 200)
    expect(accepted).toHaveLength(DASHBOARD_CODES_PER_WINDOW)
    expect(sent).toHaveLength(DASHBOARD_CODES_PER_WINDOW)
    expect(rows('admin_auth_verifications')).toHaveLength(1)
    expect(rows('admin_auth_code_caps').find((row) => row.id.startsWith('code-email:'))?.count).toBe(12)
    const codes = sent.map((letter) => /\b(\d{6})\b/.exec(letter.text)?.[1] ?? '')
    later(MINUTE + 1000)
    const entered = []
    for (const code of new Set(codes)) entered.push((await browser().enterCode(ADA, code)).status)
    expect(entered.filter((status) => status === 200)).toHaveLength(1)
  })
})

describe('what the sign-in library is told', () => {
  test('the client address comes from the header Cloudflare sets, and nothing else is switched on', () => {
    const { made } = hosted()
    expect(made).not.toBeNull()
    const settings = made ? adminAuthSettings(made) : null
    expect(settings?.advanced?.ipAddress).toEqual({ ipAddressHeaders: ['cf-connecting-ip'] })
    expect(settings?.advanced?.cookiePrefix).toBe(ADMIN_COOKIE_PREFIX)
    expect(settings?.advanced?.useSecureCookies).toBe(true)
    expect(settings?.advanced?.defaultCookieAttributes).toEqual({ sameSite: 'strict', httpOnly: true })
    expect(settings?.emailAndPassword).toEqual({ enabled: false })
    expect(settings?.socialProviders).toBeUndefined()
    expect(settings?.session).toEqual({ expiresIn: ADMIN_SESSION_SECONDS, updateAge: ADMIN_SESSION_REFRESH_SECONDS })
    expect(settings?.rateLimit).toMatchObject({ enabled: true, storage: 'database', window: 60, max: 60 })
    expect(settings?.rateLimit?.customRules).toEqual({
      '/email-otp/send-verification-otp': { window: 60, max: 5 },
      '/sign-in/email-otp': { window: 60, max: 10 },
    })
    expect(settings?.plugins?.map((plugin) => plugin.id)).toEqual(['email-otp'])
    expect(settings?.trustedOrigins).toEqual([ADMIN_WORLD.PANEL])
    expect(settings?.basePath).toBe(ADMIN_API_PATHS.AUTH)
    expect(settings?.baseURL).toBe(ADMIN_WORLD.API)
  })

  test('the store under the library is the library\'s own, and it hands a code row to one taker only', async () => {
    const { made, browser, rows } = hosted()
    const settings = made ? adminAuthSettings(made) : null
    const database = settings?.database
    expect(typeof database).toBe('function')
    const store = (database as (options: BetterAuthOptions) => DBAdapter)(settings ?? {})
    await browser().askCode(ADA)
    const [row] = rows('admin_auth_verifications')
    const taken = { model: 'verification', where: [{ field: 'id', value: row.id }] }
    const takers = await Promise.all(Array.from({ length: 5 }, () => store.consumeOne(taken)))
    expect(takers.filter((entry) => entry !== null)).toHaveLength(1)
    expect(rows('admin_auth_verifications')).toEqual([])
    expect(await store.consumeOne(taken)).toBeNull()
    expect(await store.consumeOne({ ...taken, where: [{ field: 'id', value: 'no-such-row' }] })).toBeNull()
  })

  test('an admin user row is refused for an address that is not verified, even for an admin account', async () => {
    const { made } = hosted()
    const before = (made ? adminAuthSettings(made) : null)?.databaseHooks?.user?.create?.before
    expect(typeof before).toBe('function')
    const user = { id: 'u', name: '', email: ADA, emailVerified: false, createdAt: new Date(), updatedAt: new Date() }
    await expect(Promise.resolve(before?.(user as never, undefined as never))).rejects.toMatchObject({
      body: { code: CODES.ADMIN_CODE_REFUSED },
    })
    const allowed = await before?.({ ...user, emailVerified: true } as never, undefined as never)
    expect(allowed).toMatchObject({ data: { email: ADA, name: 'ada' } })
    await expect(
      Promise.resolve(before?.({ ...user, email: EVE, emailVerified: true } as never, undefined as never)),
    ).rejects.toMatchObject({ body: { code: CODES.ADMIN_CODE_REFUSED } })
  })

  test('the body cap is four kilobytes: 4096 bytes are read, one more is not', async () => {
    const { browser, rows } = hosted()
    const bodyOf = (bytes: number): string => {
      const frame = JSON.stringify({ email: EVE, pad: '' })
      return JSON.stringify({ email: EVE, pad: 'x'.repeat(bytes - frame.length) })
    }
    expect(new TextEncoder().encode(bodyOf(4096)).byteLength).toBe(4096)
    expect(ADMIN_AUTH_BODY_MAX_BYTES).toBe(4096)
    expect((await browser().call('POST', SEND, bodyOf(4096))).status).toBe(200)
    expectRefusal(await browser().call('POST', SEND, bodyOf(4097)), CODES.ADMIN_BAD_REQUEST)
    expectRefusal(await browser().call('POST', SEND, bodyOf(4 * 1024 * 1024)), CODES.ADMIN_BAD_REQUEST)
    expect(rows('admin_auth_code_caps').find((row) => row.id.startsWith('code-email:'))?.count).toBe(1)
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
      expect(capped.map((entry) => entry[2])).toEqual([
        { cap: 'code-email', limit: DASHBOARD_CODES_PER_WINDOW, email, network: '203.0.113.6' },
      ])
      expect(console.error).toHaveBeenCalledWith('[admin]', ADMIN_LOG_EVENTS.CODE_CAPPED, capped[0]?.[2])
      expect(console.warn).not.toHaveBeenCalledWith('[admin]', ADMIN_LOG_EVENTS.CODE_CAPPED, expect.anything())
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

  test('beside the caps, one network address gets ten code entries a minute, and its asks reach the library only for an admin, after the answer', async () => {
    const { browser, sent } = await at(WINDOW_START)
    const one = '198.51.100.60'
    const asks: number[] = []
    for (let asked = 0; asked < 7; asked += 1) {
      asks.push((await browser(one).askCode(`someone-${asked}@elsewhere.test`)).status)
    }
    expect(asks).toEqual([200, 200, 200, 200, 200, 200, 200])
    expect(logged.filter((entry) => entry[1] === ADMIN_LOG_EVENTS.CODE_CAPPED)).toEqual([])
    const entries: number[] = []
    for (let entered = 0; entered < 12; entered += 1) {
      entries.push((await browser(one).enterCode(`someone-${entered}@elsewhere.test`, '000000')).status)
    }
    expect(entries).toEqual([400, 400, 400, 400, 400, 400, 400, 400, 400, 400, 429, 429])
    const refused = await browser(one).enterCode(ADA, '000000')
    expectRefusal(refused, CODES.ADMIN_TOO_MANY_ATTEMPTS)
    expect((await browser('198.51.100.61').enterCode(ADA, '000000')).status).toBe(400)
    const admins: CallAnswer[] = []
    for (let asked = 0; asked < 6; asked += 1) {
      admins.push(await browser(one).askCode(asked < 3 ? ADA : GRACE))
    }
    for (const answer of admins) expect(comparable(answer)).toEqual(comparable(admins[0] as CallAnswer))
    expect(sent.map((letter) => letter.to)).toEqual([ADA, ADA, ADA, GRACE, GRACE])
    const unmade = logged.filter((entry) => entry[1] === ADMIN_LOG_EVENTS.CODE_UNMADE)
    expect(unmade.map((entry) => entry[2])).toEqual([{ email: GRACE, status: 429, code: '' }])
    later(MINUTE + 1000)
    expect((await browser(one).askCode(ADA)).status).toBe(200)
    expect(sent).toHaveLength(6)
  })

  test('an address gets twenty codes a day, listed or not, and the cap lifts the next day', async () => {
    for (const email of [ADA, EVE]) {
      const { browser, sent } = await at(WINDOW_START)
      const statuses: number[] = []
      for (let window = 0; window < 5; window += 1) {
        for (let asked = 0; asked < DASHBOARD_CODES_PER_WINDOW; asked += 1) {
          statuses.push((await browser().askCode(email)).status)
        }
        later(DASHBOARD_CODE_WINDOW_MS)
      }
      expect(statuses.filter((status) => status === 200)).toHaveLength(ADMIN_CODES_PER_ADDRESS_PER_DAY)
      expect(statuses.slice(ADMIN_CODES_PER_ADDRESS_PER_DAY)).toEqual(Array.from({ length: 5 }, () => 429))
      expect(ADMIN_CODES_PER_ADDRESS_PER_DAY).toBe(20)
      expect(sent).toHaveLength(email === ADA ? ADMIN_CODES_PER_ADDRESS_PER_DAY : 0)
      const capped = logged.filter((entry) => entry[1] === ADMIN_LOG_EVENTS.CODE_CAPPED)
      expect(capped.map((entry) => entry[2])).toEqual([
        expect.objectContaining({ cap: 'day-code-email', limit: 20, email }),
      ])
      logged = []
      later(DAY_MS)
      expect((await browser().askCode(email)).status).toBe(200)
    }
  })

  test('the counters live in the admin tables and old ones are removed, a day counter after two days', async () => {
    setSystemTime(new Date(WINDOW_START))
    const { browser, rows } = await at(WINDOW_START, { token: await access.tokenFor({ expiresIn: '72h' }) })
    await browser('198.51.100.30').askCode(ADA)
    expect(rows('admin_auth_code_caps').map((row) => [row.id.split(':')[0], row.count])).toEqual([
      ['code-network', 1],
      ['code-email', 1],
      ['day-code-email', 1],
    ])
    later(3 * DASHBOARD_CODE_WINDOW_MS)
    await browser('198.51.100.31').askCode(GRACE)
    expect(rows('admin_auth_code_caps')).toHaveLength(4)
    const left = rows('admin_auth_code_caps').filter((row) => row.id.includes(ADA))
    expect(left.map((row) => row.id.split(':')[0])).toEqual(['day-code-email'])
    expect(JSON.stringify(rows('admin_auth_code_caps'))).not.toContain('198.51.100.30')
    setSystemTime(new Date(WINDOW_START + 2 * DAY_MS - 1000))
    await browser('198.51.100.32').askCode(EVE)
    expect(rows('admin_auth_code_caps').filter((row) => row.id.includes(ADA))).toHaveLength(1)
    setSystemTime(new Date(WINDOW_START + 2 * DAY_MS + 1000))
    await browser('198.51.100.33').askCode(EVE)
    const kept = rows('admin_auth_code_caps').map((row) => row.id.split(':').slice(0, 2).join(':'))
    expect(kept).not.toContain(`day-code-email:${ADA}`)
    expect(kept).toContain(`day-code-email:${GRACE}`)
    expect(kept).not.toContain(`code-email:${GRACE}`)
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

  test('a read needs the panel origin and X-Requested-With too, so no program reads without the panel', async () => {
    const { browser } = hosted()
    const ada = browser()
    await ada.signIn(ADA)
    expect((await ada.call('GET', SESSION)).status).toBe(200)
    expect((await ada.call('GET', ADMIN_API_PATHS.HEALTH)).status).toBe(200)
    const foreign: Record<string, string | null>[] = [
      { origin: null, [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: null },
      { origin: null },
      { [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: null },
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
    expectRefusal(await ada.call('POST', SIGN_OUT, {}), CODES.ADMIN_SIGNED_OUT)
  })

  test('a spelling of a sign-in path that the router also takes is the same route, never a way around it', async () => {
    const { browser, rows } = hosted()
    const ada = browser()
    await ada.signIn(ADA)
    expect(rows('admin_auth_sessions')).toHaveLength(1)
    const out = await ada.call('POST', '/auth/sign%2Dout', {})
    expect(out.status).toBe(200)
    expect(rows('admin_auth_sessions')).toEqual([])
    expectRefusal(await ada.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
    await ada.askCode(ADA)
    const spellings = [
      '/auth/sign-in/email%2Dotp',
      '/auth/sign%2Din/email-otp',
      '/auth/%73ign-in/email-otp',
      '/auth/sign-in/email-otp?x=1',
      '/auth/sign-in/email-ot%70',
    ]
    for (const path of spellings) {
      expectRefusal(await ada.call('POST', path, { email: ADA, otp: '000000' }), CODES.ADMIN_CODE_REFUSED)
    }
    expect(rows('admin_auth_rate_limits').map((row) => row.key.replace(/^[^/]*/, '')).toSorted()).toEqual(
      ['/email-otp/send-verification-otp', '/sign-in/email-otp', '/sign-out'].toSorted(),
    )
    expect(rows('admin_auth_code_caps').find((row) => row.id.startsWith('guess-email:'))?.count).toBe(spellings.length + 1)
    const asked = await ada.call('POST', '/auth/email-otp/send-verification%2Dotp', { email: GRACE })
    expect(asked.status).toBe(200)
    expect(rows('admin_auth_verifications').map((row) => row.identifier).toSorted()).toEqual(
      [`sign-in-otp-${ADA}`, `sign-in-otp-${GRACE}`].toSorted(),
    )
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
    const productSignIn = async (email: string, extra: Record<string, unknown> = {}): Promise<string> => {
      await product('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in', ...extra })
      const code = /\b(\d{6})\b/.exec(letters.at(-1)?.text ?? '')?.[1] ?? ''
      const done = await product('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, {
        email,
        otp: code,
        ...extra,
      })
      expect(done.status).toBe(200)
      return done.headers.getSetCookie().map((cookie) => cookie.split(';')[0]).join('; ')
    }
    return { admin, product, productSignIn }
  }

  const OTHER_PRODUCT_TABLES = [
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
  const flagOf = (world: ReturnType<typeof hosted>, email: string): number | undefined =>
    world.rows('auth_users').find((user) => user.email === email)?.admin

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
    expect(admin.rows('auth_sessions')).toEqual([])
  })

  test('the whole admin sign-in writes nothing to the product tables', async () => {
    const { admin } = both()
    const before = admin.rows('auth_users')
    expect(before.map((user) => [user.email, user.admin])).toEqual([
      [ADA, 1],
      [GRACE, 1],
    ])
    const ada = admin.browser()
    await ada.askCode(EVE)
    await ada.enterCode(ADA, '000000')
    await ada.signIn(ADA)
    await ada.call('GET', SESSION)
    admin.revoke(GRACE)
    const grace = admin.browser()
    await grace.askCode(GRACE)
    admin.grant(GRACE)
    await ada.call('POST', SIGN_OUT, {})
    expect(admin.rows('auth_users')).toEqual(before)
    for (const table of OTHER_PRODUCT_TABLES) expect(admin.rows(table)).toEqual([])
    expect(admin.rows('admin_auth_users')).toHaveLength(1)
  })

  const READ_COLUMNS = ['email', 'email_verified', 'admin']

  const narrowed = (world: ReturnType<typeof hosted>, columns: string[]): void => {
    for (const table of OTHER_PRODUCT_TABLES) world.db.raw.exec(`DROP TABLE ${table}`)
    world.db.raw.exec('ALTER TABLE auth_users RENAME TO auth_users_whole')
    world.db.raw.exec(`CREATE TABLE auth_users AS SELECT ${columns.join(', ')} FROM auth_users_whole`)
    world.db.raw.exec('DROP TABLE auth_users_whole')
    for (const change of ['INSERT', 'UPDATE', 'DELETE']) {
      world.db.raw.exec(
        `CREATE TRIGGER auth_users_locked_${change} BEFORE ${change} ON auth_users BEGIN SELECT RAISE(ABORT, 'auth_users is read-only in this test'); END`,
      )
    }
  }

  test('of the product the admin reads three columns of one table and writes nothing: it works with only those, locked', async () => {
    const { admin } = both()
    narrowed(admin, READ_COLUMNS)
    expect(() => admin.revoke(GRACE)).toThrow('read-only')
    const ada = admin.browser()
    expect((await ada.askCode(EVE)).status).toBe(200)
    expect((await ada.signIn(ADA)).status).toBe(200)
    expect((await ada.call('GET', SESSION)).status).toBe(200)
    const grace = admin.browser()
    expect((await grace.signIn(GRACE)).status).toBe(200)
    expect((await grace.call('POST', SIGN_OUT, {})).status).toBe(200)
    expect((await ada.call('GET', SESSION)).status).toBe(200)
    expect(admin.sent.map((letter) => letter.to)).toEqual([ADA, GRACE])
  })

  for (const missing of READ_COLUMNS) {
    test(`without the ${missing} column nobody is let in and nobody is signed out: the read fails, closed`, async () => {
      const { admin } = both()
      const ada = admin.browser()
      expect((await ada.signIn(ADA)).status).toBe(200)
      const grace = admin.browser()
      await grace.askCode(GRACE)
      narrowed(admin, READ_COLUMNS.filter((column) => column !== missing))
      logged = []
      const entered = await grace.enterCode(GRACE, grace.codeFor(GRACE))
      expect(entered.status).toBe(500)
      expect(entered.body.error.code).toBe(CODES.ADMIN_FAILED)
      expect(entered.cookies).toEqual([])
      const asked = await admin.browser().askCode(GRACE)
      expect(asked.status).toBe(500)
      expect(asked.body.error.code).toBe(CODES.ADMIN_FAILED)
      const read = await ada.call('GET', SESSION)
      expect(read.status).toBe(500)
      expect(read.body.error.code).toBe(CODES.ADMIN_FAILED)
      expect(read.cookies).toEqual([])
      expect(admin.rows('admin_auth_sessions')).toHaveLength(1)
      expect(admin.sent.map((letter) => letter.to)).toEqual([ADA, GRACE])
      expect(loggedEvents()).not.toContain(ADMIN_LOG_EVENTS.SESSION_NOT_ADMIN)
    })
  }

  test('with the product account table gone, nobody is an admin and the answer says nothing', async () => {
    const { admin } = both()
    admin.db.raw.exec('DROP TABLE auth_sessions')
    admin.db.raw.exec('DROP TABLE auth_accounts')
    admin.db.raw.exec('DROP TABLE auth_users')
    const asked = await admin.browser().askCode(ADA)
    expect(asked.status).toBe(500)
    expect(asked.body.error.code).toBe(CODES.ADMIN_FAILED)
    expect(JSON.stringify(asked.body)).not.toContain('auth_users')
    expect(admin.sent).toEqual([])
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

  test('the product neither reads nor writes the flag: it works with the column gone', async () => {
    const { admin, product, productSignIn } = both()
    admin.db.raw.exec('DROP TRIGGER auth_users_admin_ends_with_email')
    admin.db.raw.exec('ALTER TABLE auth_users DROP COLUMN admin')
    const cookie = await productSignIn(ADA)
    const fresh = await productSignIn('newcomer@example.test')
    for (const held of [cookie, fresh]) {
      expect((await product('GET', API_PATHS.DASHBOARD_ACCOUNT, undefined, held)).status).toBe(200)
      expect((await product('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, held)).status).toBe(200)
    }
  })

  test('a product account is an admin only by its flag, and an admin sign-in makes no product account', async () => {
    const { admin, product, productSignIn } = both({ admins: [GRACE] })
    await productSignIn(ADA)
    expect(admin.rows('auth_users').map((user) => [user.email, user.admin])).toEqual([
      [GRACE, 1],
      [ADA, 0],
    ])
    const ada = admin.browser()
    expect((await ada.askCode(ADA)).status).toBe(200)
    expect(admin.sent).toEqual([])
    expectRefusal(await ada.call('GET', SESSION), CODES.ADMIN_SIGNED_OUT)
    const grace = admin.browser()
    await grace.signIn(GRACE)
    expect(admin.rows('admin_auth_users').map((user) => user.email)).toEqual([GRACE])
    expect(admin.rows('auth_users')).toHaveLength(2)
    expect(admin.rows('auth_sessions')).toHaveLength(1)
    const value = grace.jar.get(SESSION_COOKIE) ?? ''
    expect((await product('GET', API_PATHS.DASHBOARD_ACCOUNT, undefined, `${SESSION_COOKIE}=${value}`)).status).toBe(401)
  })

  test('no product sign-in or account request can set the flag', async () => {
    const { admin, product, productSignIn } = both({ admins: [] })
    const cookie = await productSignIn(EVE, { admin: true })
    expect(flagOf(admin, EVE)).toBe(0)
    const attempts: [string, unknown][] = [
      ['/update-user', { name: 'Eve', admin: true }],
      ['/update-user', { name: 'Eve', admin: 1, emailVerified: true }],
      ['/update-user', { admin: true }],
      ['/sign-up/email', { email: 'mallory@elsewhere.test', password: 'a-long-password-1', name: 'M', admin: true }],
      ['/change-email', { newEmail: ADA, admin: true }],
      ['/sign-in/email-otp', { email: EVE, otp: '000000', admin: true }],
      ['/email-otp/verify-email', { email: EVE, otp: '000000', admin: true }],
      ['/send-verification-email', { email: EVE, admin: true }],
      ['/set-password', { newPassword: 'a-long-password-123456', admin: true }],
      ['/forget-password/email-otp', { email: EVE, admin: true }],
      ['/link-social', { provider: 'google', admin: true }],
      ['/delete-user', { admin: true }],
    ]
    for (const [path, body] of attempts) {
      await product('POST', `${API_PATHS.DASHBOARD_AUTH}${path}`, body, cookie)
    }
    await product('PATCH', API_PATHS.DASHBOARD_ACCOUNT, { name: 'Eve', admin: true }, cookie)
    expect(admin.rows('auth_users').map((user) => [user.email, user.admin])).toEqual([[EVE, 0]])
    expect((await admin.browser().askCode(EVE)).status).toBe(200)
    expect(admin.sent).toEqual([])
  })

  test('no product answer shows the flag, whether it is on or off', async () => {
    const { admin, product, productSignIn } = both()
    const cookie = await productSignIn(ADA)
    expect(flagOf(admin, ADA)).toBe(1)
    const seen: string[] = []
    for (const path of [
      `${API_PATHS.DASHBOARD_AUTH}/get-session`,
      `${API_PATHS.DASHBOARD_AUTH}/list-accounts`,
      API_PATHS.DASHBOARD_ACCOUNT,
      API_PATHS.DASHBOARD_WORKSPACE,
      API_PATHS.DASHBOARD_MEMBERS,
    ]) {
      const answer = await product('GET', path, undefined, cookie)
      expect(answer.status).toBe(200)
      seen.push(await answer.text())
    }
    const sessions = await product('GET', `${API_PATHS.DASHBOARD_AUTH}/list-sessions`, undefined, cookie)
    const changed = await product('POST', `${API_PATHS.DASHBOARD_AUTH}/update-user`, { name: 'Ada', admin: true }, cookie)
    expect([sessions.status, changed.status]).toEqual([404, 404])
    const closed = [await sessions.text(), await changed.text()]
    expect(seen[0]).toContain(ADA)
    for (const body of [...seen, ...closed]) expect(body).not.toMatch(/"admin"/)
    expect(flagOf(admin, ADA)).toBe(1)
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

  test('the mail leaves after the answer: a code that could not be sent is logged, and the answer is the same', async () => {
    const working = hosted()
    const fine = await working.browser('203.0.113.50').askCode(ADA)
    for (const failure of ['refused', 'thrown']) {
      const world = adminWorld({
        token: access.valid,
        ports: () => ({
          appUrl: null,
          wait: async () => {},
          mail: async () => {
            if (failure === 'thrown') throw new Error('the platform is down')
            return { accepted: false, detail: 'refused by the stand-in' }
          },
        }),
      })
      logged = []
      const asked = await world.browser('203.0.113.50').askCode(ADA)
      expect(comparable(asked)).toEqual(comparable(fine))
      const line = logged.find((entry) => entry[1] === ADMIN_LOG_EVENTS.CODE_UNSENT)
      expect(line?.[2]).toMatchObject({ email: ADA })
      expect(JSON.stringify(line)).toContain(failure === 'thrown' ? 'the platform is down' : 'refused by the stand-in')
      expect(world.rows('admin_auth_verifications')).toHaveLength(1)
    }
    expect(Object.values(CODES)).not.toContain('admin_mail_failed')
  })

  test('the code is made and mailed after the answer, and the answer waits for neither, for an admin or for anyone else', async () => {
    const released: (() => void)[] = []
    const letters: string[] = []
    const world = adminWorld({
      token: access.valid,
      holds: true,
      ports: () => ({
        appUrl: null,
        wait: async () => {},
        mail: (letter) =>
          new Promise((resolve) => {
            released.push(() => {
              letters.push(letter.to)
              resolve({ accepted: true, detail: '' })
            })
          }),
      }),
    })
    const admin = await world.browser().askCode(ADA)
    expect(world.rows('admin_auth_verifications')).toEqual([])
    const other = await world.browser().askCode(EVE)
    expect(admin.status).toBe(200)
    expect(comparable(other)).toEqual(comparable(admin))
    expect(letters).toEqual([])
    expect(world.background).toHaveLength(1)
    for (let turn = 0; turn < 50 && released.length === 0; turn += 1) await Bun.sleep(1)
    expect(released).toHaveLength(1)
    expect(world.rows('admin_auth_verifications')).toHaveLength(1)
    released[0]?.()
    await world.settle()
    expect(letters).toEqual([ADA])
  }, 3000)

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

  test('the local code is there the moment the answer is, with nothing left to run after it', async () => {
    const { browser, background } = local({ holds: true })
    const ada = browser()
    expect((await ada.askCode(ADA)).status).toBe(200)
    expect(background).toEqual([])
    const shown = await ada.call('GET', `${ADMIN_API_PATHS.SIGN_IN_DEV_CODE}?email=${ADA}`)
    expect(shown.status).toBe(200)
    expect((await ada.enterCode(ADA, shown.body.code)).status).toBe(200)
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
    ]
    for (const host of ['http://admin-api.internal.test:4444', 'http://localhost.evil.test:4444']) {
      const ada = local({ host }).browser()
      for (const answer of [
        await ada.call('GET', ADMIN_API_PATHS.SIGN_IN_OPTIONS),
        await ada.askCode(ADA),
        await ada.call('GET', `${ADMIN_API_PATHS.SIGN_IN_DEV_CODE}?email=${ADA}`),
      ]) {
        expect(answer.status).toBe(403)
        expect(answer.body.error.code).toBe(CODES.ADMIN_ACCESS_REQUIRED)
      }
    }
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
