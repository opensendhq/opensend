import { afterEach, describe, expect, setSystemTime, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_SESSION_TOKEN_SUFFIX,
  DASHBOARD_SIGNED_IN_COOKIE,
  DASHBOARD_SIGNED_IN_VALUE,
} from '#api/constants/dashboard-auth'
import {
  DASHBOARD_TWO_FACTOR_LETTERS,
  DASHBOARD_TWO_FACTOR_OFF_LETTER,
  DASHBOARD_TWO_FACTOR_ON_LETTER,
} from '#api/constants/dashboard-system-mail'
import {
  DASHBOARD_BACKUP_CODE_COUNT,
  DASHBOARD_TWO_FACTOR_COOKIE,
  DASHBOARD_TWO_FACTOR_LOCK,
  DASHBOARD_TWO_FACTOR_OWNER_FIRST,
  DASHBOARD_TWO_FACTOR_OWNER_ONLY,
  DASHBOARD_TWO_FACTOR_PENDING_SECONDS,
  DASHBOARD_TWO_FACTOR_PEOPLE_ONLY,
} from '#api/constants/dashboard-two-factor'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { designInput } from '#api/lib/dashboard/design-schemas'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { systemBrandOf, systemLetterDesign } from '#api/lib/dashboard/system-mail'
import { startTwoFactor } from '#api/lib/dashboard/two-factor'
import {
  backupCodeOf,
  base32Of,
  bytesOfBase32,
  newBackupCodes,
  shownBackupCode,
  totpCodeAt,
  totpStepAt,
  totpStepOf,
  totpUriOf,
  typedCodeOf,
} from '#api/lib/dashboard/totp'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { joinedInvitations } from '#api/testing/invitations'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const SECRET = 'a-secret-that-is-long-enough-for-tests-0123456789'
const BASE: DashboardEnv = { AUTH_SECRET: SECRET, APP_URL: APP, API_URL: API }
const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE
const PASSWORD = 'Correct-horse-9'

const worldOf = (kind: string, extra: DashboardEnv = {}) => {
  const db = kind === 'd1' ? sqliteD1() : undefined
  const env: DashboardEnv = { ...BASE, ...extra, ...(db ? { DB: db } : {}) }
  const store = db ? d1DashboardStore(db) : memoryDashboardStore()
  const sent: DashboardSystemMail[] = []
  const started = Date.now()
  const clock = {
    moved: 0,
    get ahead() {
      return this.moved
    },
    set ahead(value: number) {
      this.moved = value
      setSystemTime(new Date(started + value))
    },
  }
  clock.ahead = 0
  const now = () => Date.now()
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now,
    sign: (value) => signedWith(SECRET, value),
    appUrl: APP,
    apiUrl: API,
    passwords: extra.AUTH_PASSWORDS === 'on',
    mail: async (mail) => {
      sent.push(mail)
      return { accepted: true, detail: '' }
    },
  }
  const auth = createDashboardAuth(env, store, ports)
  if (!auth) throw new Error('sign-in is off in this world')
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => auth, platform: () => null })
  let browsers = 0

  const browser = () => {
    browsers += 1
    const from = `203.0.113.${browsers}`
    const jar = new Map<string, string>()
    const call = async (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
      const answer = await app.fetch(
        new Request(`${API}${path}`, {
          method,
          redirect: 'manual',
          headers: {
            origin: APP,
            'cf-connecting-ip': from,
            ...(body === undefined ? {} : { 'content-type': 'application/json' }),
            ...(jar.size ? { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') } : {}),
            ...headers,
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        }),
        env,
      )
      const cookies = answer.headers.getSetCookie()
      for (const cookie of cookies) {
        const [pair = ''] = cookie.split(';')
        const at = pair.indexOf('=')
        const name = pair.slice(0, at)
        const value = pair.slice(at + 1)
        if (!value || /max-age=0/i.test(cookie)) jar.delete(name)
        else jar.set(name, value)
      }
      const text = await answer.text()
      let parsed: any = null
      try {
        parsed = text ? JSON.parse(text) : null
      } catch {
        parsed = text
      }
      return { status: answer.status, body: parsed, cookies, location: answer.headers.get('location'), headers: answer.headers }
    }
    const codeFor = (email: string): string => {
      const mail = [...sent].reverse().find((entry) => entry.to === email && /sign-in code/.test(entry.subject))
      return /\b(\d{6})\b/.exec(mail?.text ?? '')?.[1] ?? ''
    }
    const firstStep = async (email: string) => {
      const asked = await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
      expect(asked.status).toBe(200)
      const done = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp: codeFor(email) })
      expect(done.status).toBe(200)
      return done
    }
    const sessionToken = (): string =>
      [...jar].find(([name]) => name.endsWith(DASHBOARD_SESSION_TOKEN_SUFFIX))?.[1] ?? ''
    const status = async () => (await call('GET', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR)).body
    const turnOn = async (email: string) => {
      await firstStep(email)
      const setup = await call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
      expect(setup.status).toBe(200)
      const secret: string = setup.body.secret
      const enabled = await call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, {
        code: await totpCodeAt(secret, totpStepAt(now())),
      })
      expect(enabled.status).toBe(200)
      clock.ahead += MINUTE
      return { secret, backupCodes: enabled.body.backupCodes as string[] }
    }
    const secondStep = (code: string) => call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_VERIFY, { code })
    return { call, codeFor, firstStep, sessionToken, status, turnOn, secondStep, jar }
  }

  const codeOf = (secret: string) => totpCodeAt(secret, totpStepAt(now()))
  const wrongOf = async (secret: string) => ((await codeOf(secret)) === '000000' ? '111111' : '000000')
  const toMorning = () => {
    clock.ahead += DAY - (now() % DAY) + 60 * MINUTE
  }
  const noticesTo = (email: string, subject: string) =>
    sent.filter((mail) => mail.to === email && mail.subject === subject)
  return { browser, sent, store, env, auth, ports, clock, now, codeOf, wrongOf, toMorning, noticesTo }
}

afterEach(() => {
  setSystemTime()
})

const app_authorize = async (
  person: { call: (method: string, path: string, body?: unknown, headers?: Record<string, string>) => Promise<any> },
  clientId: string,
  redirect: string,
  challenge: string,
): Promise<string> => {
  const query = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirect,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state: 'xyz',
  })
  const started = await person.call('GET', `${API_PATHS.DASHBOARD_OAUTH_AUTHORIZE}?${query}`)
  expect(started.status).toBe(302)
  return new URL(started.location ?? '').searchParams.get('request') ?? ''
}

const hintIn = (cookies: string[], name: string) => cookies.find((cookie) => cookie.startsWith(`${name}=`)) ?? ''

describe('the codes', () => {
  test('one-time codes match the published test values, with one step of slack either way', async () => {
    const secret = base32Of(new TextEncoder().encode('12345678901234567890'))
    expect(secret).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ')
    expect(new TextDecoder().decode(bytesOfBase32(secret))).toBe('12345678901234567890')
    const published: [number, string][] = [
      [59, '287082'],
      [1111111109, '081804'],
      [1111111111, '050471'],
      [1234567890, '005924'],
      [2000000000, '279037'],
      [20000000000, '353130'],
    ]
    for (const [seconds, code] of published) {
      expect(await totpCodeAt(secret, totpStepAt(seconds * 1000))).toBe(code)
    }
    expect(await totpStepOf(secret, '287082', 59_000)).toBe(1)
    expect(await totpStepOf(secret, '287082', 89_000)).toBe(1)
    expect(await totpStepOf(secret, '287082', 29_000)).toBe(1)
    expect(await totpStepOf(secret, '287082', 120_000)).toBeNull()
    expect(await totpStepOf(secret, '28708', 59_000)).toBeNull()
    expect(await totpStepOf(secret, '2870820', 59_000)).toBeNull()
    for (const size of [1, 2, 3, 4, 5, 19, 20, 21]) {
      const bytes = crypto.getRandomValues(new Uint8Array(size))
      expect([...bytesOfBase32(base32Of(bytes))]).toEqual([...bytes])
    }
  })

  test('the address an authenticator app scans names the product and the account', () => {
    const uri = totpUriOf('GEZDGNBVGY3TQOJQ', 'Open Send', 'ada+tag@example.com')
    expect(uri).toBe(
      'otpauth://totp/Open%20Send:ada%2Btag%40example.com?secret=GEZDGNBVGY3TQOJQ&issuer=Open%20Send&algorithm=SHA1&digits=6&period=30',
    )
  })

  test('backup codes are ten, all different, and read the same however they are typed', () => {
    const codes = newBackupCodes()
    expect(codes).toHaveLength(DASHBOARD_BACKUP_CODE_COUNT)
    expect(new Set(codes).size).toBe(codes.length)
    for (const code of codes) {
      expect(code).toMatch(/^[0-9a-hjkmnp-tv-z]{10}$/)
      const shown = shownBackupCode(code)
      expect(shown).toMatch(/^.{5}-.{5}$/)
      expect(backupCodeOf(typedCodeOf(shown))).toBe(code)
      expect(backupCodeOf(typedCodeOf(` ${shown.toUpperCase()} `))).toBe(code)
      expect(backupCodeOf(typedCodeOf(code))).toBe(code)
    }
    expect(backupCodeOf(typedCodeOf('OIL23-45678'))).toBe('0112345678')
    expect(backupCodeOf(typedCodeOf('too-short'))).toBeNull()
    expect(backupCodeOf(typedCodeOf('uuuuu-uuuuu'))).toBeNull()
  })

  test('every security letter is a design the product itself would take', () => {
    const brand = systemBrandOf({ appUrl: 'https://mail.example.com' })
    for (const letter of DASHBOARD_TWO_FACTOR_LETTERS) {
      const checked = designInput.safeParse(systemLetterDesign(letter, brand))
      expect(checked.success ? [] : checked.error.issues).toEqual([])
      expect(`${letter.subject}${letter.title}${letter.lines.join('')}${letter.notes.join('')}`).not.toContain('—')
    }
  })
})

describe.each(['memory', 'd1'])('two-factor authentication on the %s store', (kind) => {
  test('says where a browser stands: signed out, signed in, and whether it is on', async () => {
    const { browser } = worldOf(kind)
    const ada = browser()
    expect(await ada.status()).toEqual({
      state: 'signed_out',
      email: '',
      enabled: false,
      enabledAt: null,
      backupCodes: 0,
      fresh: false,
      required: [],
      programs: false,
    })
    await ada.firstStep('ada@example.com')
    expect(await ada.status()).toEqual({
      state: 'signed_in',
      email: 'ada@example.com',
      enabled: false,
      enabledAt: null,
      backupCodes: 0,
      fresh: true,
      required: [],
      programs: false,
    })
  })

  test('turning it on takes a code from the app, gives ten backup codes once, and mails a notice', async () => {
    const { browser, codeOf, noticesTo, clock, store } = worldOf(kind)
    const ada = browser()
    await ada.firstStep('ada@example.com')
    const early = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code: '123456' })
    expect(early.status).toBe(409)
    expect(early.body.code).toBe('two_factor_setup_gone')
    const setup = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    expect(setup.status).toBe(200)
    expect(setup.body.secret).toMatch(/^[A-Z2-7]{32}$/)
    expect(setup.body.uri).toStartWith(`otpauth://totp/${encodeURIComponent(PRODUCT_NAME)}:ada%40example.com?secret=${setup.body.secret}&`)
    expect((await ada.status()).enabled).toBe(false)

    const right = await codeOf(setup.body.secret)
    const wrong = right === '000000' ? '111111' : '000000'
    const miss = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code: wrong })
    expect(miss.status).toBe(400)
    expect(miss.body.code).toBe('two_factor_code_wrong')
    expect((await ada.status()).enabled).toBe(false)

    const done = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code: right })
    expect(done.status).toBe(200)
    expect(done.body.backupCodes).toHaveLength(DASHBOARD_BACKUP_CODE_COUNT)
    for (const code of done.body.backupCodes) expect(code).toMatch(/^[0-9a-z]{5}-[0-9a-z]{5}$/)
    const status = await ada.status()
    expect(status).toMatchObject({ state: 'signed_in', enabled: true, backupCodes: DASHBOARD_BACKUP_CODE_COUNT })
    expect(Date.parse(status.enabledAt)).toBeGreaterThan(0)
    expect(noticesTo('ada@example.com', DASHBOARD_TWO_FACTOR_ON_LETTER.subject)).toHaveLength(1)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)

    const kept = await store.get('two_factors', '_', (await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.user.id)
    expect(kept?.secret).toStartWith('v1.')
    expect(kept?.secret).not.toContain(setup.body.secret)
    expect(JSON.stringify(kept)).not.toContain(done.body.backupCodes[0].replace('-', ''))
    for (const hash of kept?.backupCodes ?? []) expect(hash).toMatch(/^[0-9a-f]{64}$/)

    const again = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    expect(again.status).toBe(409)
    expect(again.body.code).toBe('two_factor_on')
    clock.ahead += MINUTE
    const twice = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code: await codeOf(setup.body.secret) })
    expect(twice.status).toBe(409)
  })

  test('it can only be set up shortly after signing in, and a setup that waits too long is gone', async () => {
    const { browser, codeOf, clock } = worldOf(kind)
    const ada = browser()
    await ada.firstStep('ada@example.com')
    clock.ahead += 16 * MINUTE
    expect((await ada.status()).fresh).toBe(false)
    const stale = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    expect(stale.status).toBe(403)
    expect(stale.body.code).toBe('sign_in_stale')

    clock.ahead = 0
    const grace = browser()
    await grace.firstStep('grace@example.com')
    const setup = await grace.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    clock.ahead += 61 * MINUTE
    const late = await grace.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code: await codeOf(setup.body.secret) })
    expect(late.status).toBe(409)
    expect(late.body.code).toBe('two_factor_setup_gone')
    expect((await grace.status()).enabled).toBe(false)
  })

  test('turning it on signs every other session of that person out', async () => {
    const { browser } = worldOf(kind)
    const laptop = browser()
    const phone = browser()
    await phone.firstStep('ada@example.com')
    expect((await phone.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
    await laptop.turnOn('ada@example.com')
    expect((await laptop.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
    expect((await phone.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
    expect((await phone.status()).state).toBe('signed_out')
  })

  test('signing in then stops after the first step until the code from the app is given', async () => {
    const { browser, codeOf } = worldOf(kind, { COOKIE_DOMAIN: 'example.com' })
    const { secret } = await browser().turnOn('ada@example.com')

    const ada = browser()
    const first = await ada.firstStep('ada@example.com')
    const waiting = hintIn(first.cookies, DASHBOARD_TWO_FACTOR_COOKIE)
    expect(waiting).toStartWith(`${DASHBOARD_TWO_FACTOR_COOKIE}=${DASHBOARD_SIGNED_IN_VALUE};`)
    expect(waiting).toContain(`Max-Age=${DASHBOARD_TWO_FACTOR_PENDING_SECONDS}`)
    expect(waiting).toContain('Domain=example.com')
    expect(waiting).not.toMatch(/httponly/i)
    const marker = hintIn(first.cookies, DASHBOARD_SIGNED_IN_COOKIE)
    expect(marker).toStartWith(`${DASHBOARD_SIGNED_IN_COOKIE}=;`)
    expect(marker).toMatch(/max-age=0/i)
    const pendingToken = ada.sessionToken()
    expect(pendingToken).not.toBe('')

    expect(await ada.status()).toEqual({
      state: 'pending',
      email: 'ada@example.com',
      enabled: true,
      enabledAt: null,
      backupCodes: 0,
      fresh: false,
      required: [],
      programs: false,
    })
    for (const path of [API_PATHS.DASHBOARD_WORKSPACE, API_PATHS.DASHBOARD_ACCOUNT, API_PATHS.DASHBOARD_DOMAINS]) {
      expect((await ada.call('GET', path)).status).toBe(401)
    }
    const session = await ada.call('GET', API_PATHS.DASHBOARD_AUTH_SESSION)
    expect(session.status).toBe(200)
    expect(session.body).toBeNull()
    const closed: [string, string][] = [
      ['GET', '/v1/auth/list-accounts'],
      ['GET', '/v1/auth/list-sessions'],
      ['POST', '/v1/auth/revoke-sessions'],
      ['POST', '/v1/auth/update-user'],
      ['POST', '/v1/auth/update-session'],
      ['POST', '/v1/auth/verify-password'],
      ['POST', '/v1/auth/revoke-session'],
      ['POST', '/v1/auth/revoke-other-sessions'],
      ['POST', '/v1/auth/link-social'],
      ['POST', '/v1/auth/unlink-account'],
      ['GET', '/v1/auth/account-info'],
      ['POST', '/v1/auth/get-access-token'],
      ['POST', '/v1/auth/refresh-token'],
      ['POST', '/v1/auth/change-email'],
      ['POST', '/v1/auth/delete-user'],
      ['POST', '/v1/auth/email-otp/request-email-change'],
      ['POST', '/v1/auth/email-otp/change-email'],
      ['POST', API_PATHS.DASHBOARD_AUTH_CHANGE_PASSWORD],
      ['POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP],
      ['POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE],
      ['POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_DISABLE],
      ['POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_BACKUP_CODES],
    ]
    for (const [method, path] of closed) {
      const answer = await ada.call(method, path, method === 'POST' ? { code: '123456', name: 'Eve' } : undefined)
      expect({ path, status: answer.status, code: answer.body?.code }).toEqual({ path, status: 403, code: 'two_factor_needed' })
    }
    const decided = await ada.call('POST', API_PATHS.DASHBOARD_OAUTH_DECISION, { request: 'x', allow: true })
    expect(decided.status).toBe(401)

    const right = await codeOf(secret)
    const wrong = right === '000000' ? '111111' : '000000'
    const miss = await ada.secondStep(wrong)
    expect(miss.status).toBe(400)
    expect(miss.body.code).toBe('two_factor_code_wrong')
    expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)

    const done = await ada.secondStep(right)
    expect(done.status).toBe(200)
    expect(done.body).toEqual({ backupCodes: DASHBOARD_BACKUP_CODE_COUNT })
    expect(ada.sessionToken()).not.toBe('')
    expect(ada.sessionToken()).not.toBe(pendingToken)
    const signedIn = hintIn(done.cookies, DASHBOARD_SIGNED_IN_COOKIE)
    expect(signedIn).toStartWith(`${DASHBOARD_SIGNED_IN_COOKIE}=${DASHBOARD_SIGNED_IN_VALUE};`)
    expect(signedIn).toContain('Domain=example.com')
    expect(hintIn(done.cookies, DASHBOARD_TWO_FACTOR_COOKIE)).toMatch(/max-age=0/i)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
    expect((await ada.status()).state).toBe('signed_in')
    expect((await ada.call('GET', API_PATHS.DASHBOARD_AUTH_SESSION)).body.user.email).toBe('ada@example.com')

    const thief = browser()
    thief.jar.set([...ada.jar.keys()].find((name) => name.endsWith(DASHBOARD_SESSION_TOKEN_SUFFIX)) ?? '', pendingToken)
    expect((await thief.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
    expect((await thief.status()).state).toBe('signed_out')

    const twice = await ada.secondStep(await codeOf(secret))
    expect(twice.status).toBe(409)
  })

  test('a code from the app works once', async () => {
    const { browser, codeOf, clock } = worldOf(kind)
    const { secret } = await browser().turnOn('ada@example.com')
    const code = await codeOf(secret)
    const first = browser()
    await first.firstStep('ada@example.com')
    expect((await first.secondStep(code)).status).toBe(200)

    const second = browser()
    await second.firstStep('ada@example.com')
    const replay = await second.secondStep(code)
    expect(replay.status).toBe(400)
    expect(replay.body.code).toBe('two_factor_code_wrong')
    clock.ahead += MINUTE
    expect((await second.secondStep(await codeOf(secret))).status).toBe(200)
  })

  test('a backup code gets in once, however it is typed, and a notice says how many are left', async () => {
    const { browser, noticesTo } = worldOf(kind)
    const { backupCodes } = await browser().turnOn('ada@example.com')
    const [one = '', two = ''] = backupCodes

    const ada = browser()
    await ada.firstStep('ada@example.com')
    const done = await ada.secondStep(one.toUpperCase().replace('-', ' '))
    expect(done.status).toBe(200)
    expect(done.body).toEqual({ backupCodes: DASHBOARD_BACKUP_CODE_COUNT - 1 })
    expect((await ada.status()).backupCodes).toBe(DASHBOARD_BACKUP_CODE_COUNT - 1)
    const [notice] = noticesTo('ada@example.com', `A backup code was used on your ${PRODUCT_NAME} account`)
    expect(notice?.text).toContain(`Backup codes left: ${DASHBOARD_BACKUP_CODE_COUNT - 1}.`)

    const again = browser()
    await again.firstStep('ada@example.com')
    expect((await again.secondStep(one)).status).toBe(400)
    expect((await again.secondStep('aaaaa-aaaaa')).status).toBe(400)
    expect((await again.secondStep(two)).status).toBe(200)
    expect((await again.status()).backupCodes).toBe(DASHBOARD_BACKUP_CODE_COUNT - 2)
  })

  test('five wrong codes stop every further try for a while, even the right one, and the person is told', async () => {
    const { browser, codeOf, clock, noticesTo } = worldOf(kind)
    const { secret } = await browser().turnOn('ada@example.com')
    const eve = browser()
    await eve.firstStep('ada@example.com')
    const right = await codeOf(secret)
    const wrong = right === '000000' ? '111111' : '000000'
    const statuses: number[] = []
    for (let attempt = 0; attempt < 5; attempt += 1) statuses.push((await eve.secondStep(wrong)).status)
    expect(statuses).toEqual([400, 400, 400, 400, 400])
    const blocked = await eve.secondStep(right)
    expect(blocked.status).toBe(429)
    expect(blocked.body.code).toBe('too_many_attempts')
    expect((await eve.secondStep(right)).status).toBe(429)
    expect(noticesTo('ada@example.com', `Wrong two-factor codes were entered for your ${PRODUCT_NAME} account`)).toHaveLength(1)
    expect((await eve.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)

    clock.ahead += 16 * MINUTE
    const ada = browser()
    await ada.firstStep('ada@example.com')
    expect((await ada.secondStep(await codeOf(secret))).status).toBe(200)
  })

  test('refused tries use up nothing, and a backup code still gets in while codes from the app are paused', async () => {
    const { browser, codeOf, wrongOf, clock, toMorning } = worldOf(kind)
    toMorning()
    const { secret, backupCodes } = await browser().turnOn('ada@example.com')
    const eve = browser()
    await eve.firstStep('ada@example.com')
    const statuses: number[] = []
    for (let attempt = 0; attempt < 17; attempt += 1) statuses.push((await eve.secondStep(await wrongOf(secret))).status)
    expect(statuses.filter((status) => status === 400)).toHaveLength(5)
    expect(statuses.filter((status) => status === 429)).toHaveLength(12)
    clock.ahead += 2 * MINUTE
    for (let attempt = 0; attempt < 12; attempt += 1) expect((await eve.secondStep(await wrongOf(secret))).status).toBe(429)

    clock.ahead += 2 * MINUTE
    const ada = browser()
    await ada.firstStep('ada@example.com')
    expect((await ada.secondStep(await codeOf(secret))).status).toBe(429)
    const [backup = ''] = backupCodes
    expect((await ada.secondStep(backup)).status).toBe(200)

    clock.ahead += 16 * MINUTE
    const later = browser()
    await later.firstStep('ada@example.com')
    expect((await later.secondStep(await codeOf(secret))).status).toBe(200)
  })

  test('a guesser who stays under the pause is still reported, once a day', async () => {
    const { browser, wrongOf, clock, toMorning, noticesTo } = worldOf(kind)
    toMorning()
    const { secret } = await browser().turnOn('ada@example.com')
    const subject = `Wrong two-factor codes were entered for your ${PRODUCT_NAME} account`
    const eve = browser()
    await eve.firstStep('ada@example.com')
    for (let attempt = 0; attempt < 4; attempt += 1) expect((await eve.secondStep(await wrongOf(secret))).status).toBe(400)
    expect(noticesTo('ada@example.com', subject)).toHaveLength(0)

    clock.ahead += 16 * MINUTE
    await eve.firstStep('ada@example.com')
    expect((await eve.secondStep(await wrongOf(secret))).status).toBe(400)
    expect(noticesTo('ada@example.com', subject)).toHaveLength(1)
    for (let attempt = 0; attempt < 3; attempt += 1) expect((await eve.secondStep(await wrongOf(secret))).status).toBe(400)
    expect(noticesTo('ada@example.com', subject)).toHaveLength(1)
  })

  test('confirming a setup that is not there counts no try, and a setup never replaces a confirmed one', async () => {
    const { browser, store, ports, codeOf, clock, now } = worldOf(kind)
    clock.ahead += 15 * MINUTE - (now() % (15 * MINUTE)) + MINUTE
    const ada = browser()
    await ada.firstStep('ada@example.com')
    const statuses: number[] = []
    for (let round = 0; round < 3; round += 1) {
      for (let attempt = 0; attempt < 12; attempt += 1) {
        statuses.push((await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code: '123456' })).status)
      }
      clock.ahead += 2 * MINUTE
    }
    expect(statuses.every((status) => status === 409)).toBe(true)
    const setup = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    expect(setup.status).toBe(200)
    const enabled = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code: await codeOf(setup.body.secret) })
    expect(enabled.status).toBe(200)

    const userId = (await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.user.id
    const confirmed = await store.get('two_factors', '_', userId)
    expect(await startTwoFactor({ store, ports, secret: SECRET }, { id: userId, email: 'ada@example.com' })).toBeNull()
    expect(await store.get('two_factors', '_', userId)).toEqual(confirmed)
  })

  test('right codes do not use up the tries', async () => {
    const { browser, codeOf, clock } = worldOf(kind)
    const ada = browser()
    const { secret } = await ada.turnOn('ada@example.com')
    for (let round = 0; round < 7; round += 1) {
      const made = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_BACKUP_CODES, { code: await codeOf(secret) })
      expect(made.status).toBe(200)
      clock.ahead += MINUTE
    }
  })

  test('the second step has to follow the first within ten minutes', async () => {
    const { browser, codeOf, clock } = worldOf(kind)
    const { secret } = await browser().turnOn('ada@example.com')
    const ada = browser()
    await ada.firstStep('ada@example.com')
    clock.ahead += 11 * MINUTE
    const late = await ada.secondStep(await codeOf(secret))
    expect(late.status).toBe(401)
    expect(late.body.code).toBe('two_factor_expired')
    expect(ada.sessionToken()).toBe('')
    expect(hintIn(late.cookies, DASHBOARD_TWO_FACTOR_COOKIE)).toMatch(/max-age=0/i)
    expect((await ada.status()).state).toBe('signed_out')

    const slow = browser()
    await slow.firstStep('ada@example.com')
    clock.ahead += 11 * MINUTE
    expect((await slow.status()).state).toBe('signed_out')
    expect(slow.sessionToken()).toBe('')
  })

  test('turning it off takes a code, signs the other sessions out and never wakes a half sign-in', async () => {
    const { browser, codeOf, clock, noticesTo, store } = worldOf(kind)
    const ada = browser()
    const { secret } = await ada.turnOn('ada@example.com')
    const other = browser()
    await other.firstStep('ada@example.com')
    expect((await other.secondStep(await codeOf(secret))).status).toBe(200)
    clock.ahead += MINUTE
    const half = browser()
    await half.firstStep('ada@example.com')

    const right = await codeOf(secret)
    const wrong = right === '000000' ? '111111' : '000000'
    const miss = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_DISABLE, { code: wrong })
    expect(miss.status).toBe(400)
    expect((await ada.status()).enabled).toBe(true)
    const none = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_DISABLE, {})
    expect(none.status).toBe(400)

    const off = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_DISABLE, { code: right })
    expect(off.status).toBe(200)
    expect(off.body).toEqual({ enabled: false })
    expect(await ada.status()).toMatchObject({ state: 'signed_in', enabled: false, enabledAt: null, backupCodes: 0 })
    expect(noticesTo('ada@example.com', DASHBOARD_TWO_FACTOR_OFF_LETTER.subject)).toHaveLength(1)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
    expect((await other.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
    expect((await half.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
    expect((await half.status()).state).toBe('signed_out')
    const userId = (await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.user.id
    expect(await store.get('two_factors', '_', userId)).toBeNull()

    const plain = browser()
    await plain.firstStep('ada@example.com')
    expect((await plain.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
    const gone = await plain.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_DISABLE, { code: right })
    expect(gone.status).toBe(409)
    expect(gone.body.code).toBe('two_factor_off')
  })

  test('new backup codes take a code and replace the old ones', async () => {
    const { browser, codeOf, clock } = worldOf(kind)
    const ada = browser()
    const { secret, backupCodes } = await ada.turnOn('ada@example.com')
    const refused = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_BACKUP_CODES, { code: '' })
    expect(refused.status).toBe(400)
    const made = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_BACKUP_CODES, { code: await codeOf(secret) })
    expect(made.status).toBe(200)
    expect(made.body.backupCodes).toHaveLength(DASHBOARD_BACKUP_CODE_COUNT)
    expect(made.body.backupCodes.some((code: string) => backupCodes.includes(code))).toBe(false)
    clock.ahead += MINUTE

    const old = browser()
    await old.firstStep('ada@example.com')
    expect((await old.secondStep(backupCodes[0] ?? '')).status).toBe(400)
    expect((await old.secondStep(made.body.backupCodes[0])).status).toBe(200)
  })

  test('a workspace that requires it opens to nobody without it, and to everyone with it', async () => {
    const { browser, store } = worldOf(kind)
    const owner = browser()
    await owner.turnOn('ada@example.com')
    const workspace = (await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
    const held = await store.get('workspaces', workspace.id, workspace.id)
    if (held) await store.put('workspaces', { ...held, plan: { ...held.plan, id: 'pro', name: 'Pro' } })
    const invited = await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'linus@example.com', role: 'admin' })
    expect(invited.status).toBe(200)
    const key = await owner.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'ci', access: 'full' })
    expect(key.status).toBe(200)

    const linus = browser()
    await linus.firstStep('linus@example.com')
    expect(await joinedInvitations(linus.call)).toEqual([200])
    const inside = { 'x-workspace': workspace.id }
    expect((await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)).status).toBe(200)
    await store.adjust('workspaces', workspace.id, workspace.id, { at: Date.now(), set: { requireTwoFactor: true } })

    const locked: [string, string][] = [
      ['GET', API_PATHS.DASHBOARD_WORKSPACE],
      ['GET', API_PATHS.DASHBOARD_MEMBERS],
      ['GET', API_PATHS.DASHBOARD_EMAILS],
      ['GET', API_PATHS.DASHBOARD_API_KEYS],
      ['GET', API_PATHS.DASHBOARD_METHODS],
      ['POST', API_PATHS.DASHBOARD_API_KEYS],
      ['PATCH', API_PATHS.DASHBOARD_WORKSPACE],
    ]
    for (const [method, path] of locked) {
      const answer = await linus.call(method, path, method === 'GET' ? undefined : { name: 'x' }, inside)
      expect({ path, status: answer.status, error: answer.body.error }).toMatchObject({
        path,
        status: 403,
        error: { type: 'permission_error', code: 'forbidden', message: DASHBOARD_TWO_FACTOR_LOCK.message },
      })
    }
    const account = await linus.call('GET', API_PATHS.DASHBOARD_ACCOUNT, undefined, inside)
    expect(account.status).toBe(200)
    expect(account.body.workspaces.find((entry: any) => entry.id === workspace.id)).toMatchObject({ current: true, role: 'admin' })
    const decided = await linus.call('POST', API_PATHS.DASHBOARD_OAUTH_DECISION, { request: 'x', allow: true, workspaceId: workspace.id }, inside)
    expect([400, 403]).toContain(decided.status)
    expect((await linus.status()).required).toEqual([workspace.name])
    expect((await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
    const withKey = await browser().call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, { authorization: `Bearer ${key.body.token}` })
    expect(withKey.status).toBe(200)

    const own = (await linus.call('GET', API_PATHS.DASHBOARD_ACCOUNT, undefined, inside)).body.workspaces
    expect(own).toHaveLength(2)

    const setup = await linus.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    expect(setup.status).toBe(200)
    const enabled = await linus.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, {
      code: await totpCodeAt(setup.body.secret, totpStepAt(Date.now())),
    })
    expect(enabled.status).toBe(200)
    expect((await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)).status).toBe(200)
    expect((await linus.call('GET', API_PATHS.DASHBOARD_MEMBERS, undefined, inside)).status).toBe(200)
    const rows = await store.findMany('members', 'email', 'linus@example.com')
    expect(rows.map((row) => row.twoFactor)).toEqual([true, true])
  })

  test('only the owner, with it on, makes a workspace require it, and only people see who has it', async () => {
    const { browser, store, codeOf } = worldOf(kind)
    const owner = browser()
    await owner.firstStep('ada@example.com')
    const workspace = (await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
    const held = await store.get('workspaces', workspace.id, workspace.id)
    if (held) await store.put('workspaces', { ...held, plan: { ...held.plan, id: 'pro', name: 'Pro' } })
    for (const [email, role] of [['linus@example.com', 'admin'], ['grace@example.com', 'viewer']]) {
      expect((await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email, role })).status).toBe(200)
    }
    const key = await owner.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'ci', access: 'full' })
    const inside = { 'x-workspace': workspace.id }

    const early = await owner.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, { requireTwoFactor: true })
    expect(early.status).toBe(409)
    expect(early.body.error).toMatchObject({ code: 'conflict', message: DASHBOARD_TWO_FACTOR_OWNER_FIRST.message })
    const relaxed = await owner.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, { requireTwoFactor: false })
    expect(relaxed.status).toBe(200)
    expect((await owner.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, {})).status).toBe(422)

    const setup = await owner.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    expect((await owner.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code: await codeOf(setup.body.secret) })).status).toBe(200)
    expect((await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE_SECURITY)).body).toEqual({
      object: 'workspace_security',
      requireTwoFactor: false,
      viewer: { owner: true, twoFactor: true },
      members: [{ id: expect.any(String), name: 'ada', email: 'ada@example.com', role: 'owner', twoFactor: true }],
    })

    const linus = browser()
    await linus.firstStep('linus@example.com')
    expect(await joinedInvitations(linus.call)).toEqual([200])
    const grace = browser()
    await grace.firstStep('grace@example.com')
    expect(await joinedInvitations(grace.call)).toEqual([200])
    const seen = await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, undefined, inside)
    expect(seen.status).toBe(200)
    expect(seen.body.viewer).toEqual({ owner: false, twoFactor: false })
    expect(seen.body.members.map((member: any) => [member.email, member.role, member.twoFactor])).toEqual([
      ['ada@example.com', 'owner', true],
      ['linus@example.com', 'admin', false],
      ['grace@example.com', 'viewer', false],
    ])
    const narrow = await grace.call('GET', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, undefined, inside)
    expect(narrow.status).toBe(200)
    expect(narrow.body).toMatchObject({ requireTwoFactor: false, viewer: { owner: false, twoFactor: false }, members: null })

    const byAdmin = await linus.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, { requireTwoFactor: true }, inside)
    expect(byAdmin.status).toBe(403)
    expect(byAdmin.body.error.message).toBe(DASHBOARD_TWO_FACTOR_OWNER_ONLY.message)
    const withKey = { authorization: `Bearer ${key.body.token}` }
    const keyReads = await browser().call('GET', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, undefined, withKey)
    expect(keyReads.status).toBe(403)
    expect(keyReads.body.error.message).toBe(DASHBOARD_TWO_FACTOR_PEOPLE_ONLY.message)
    const keyWrites = await browser().call('PATCH', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, { requireTwoFactor: true }, withKey)
    expect(keyWrites.status).toBe(403)
    expect((await store.get('workspaces', workspace.id, workspace.id))?.requireTwoFactor).toBe(false)

    const on = await owner.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, { requireTwoFactor: true })
    expect(on.status).toBe(200)
    expect(on.body.requireTwoFactor).toBe(true)
    expect((await store.get('workspaces', workspace.id, workspace.id))?.requireTwoFactor).toBe(true)
    for (const person of [linus, grace]) {
      const shut = await person.call('GET', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, undefined, inside)
      expect(shut.status).toBe(403)
      expect(shut.body.error.message).toBe(DASHBOARD_TWO_FACTOR_LOCK.message)
    }
    expect((await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
    expect((await browser().call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, withKey)).status).toBe(200)

    const off = await owner.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, { requireTwoFactor: false })
    expect(off.body.requireTwoFactor).toBe(false)
    expect((await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)).status).toBe(200)
  })

  test('the update-user route of the sign-in library cannot switch it off', async () => {
    const { browser } = worldOf(kind)
    const ada = browser()
    await ada.turnOn('ada@example.com')
    const renamed = await ada.call('POST', '/v1/auth/update-user', { twoFactorEnabled: false, name: 'Ada' })
    expect(renamed.status).toBe(404)
    expect((await ada.status()).enabled).toBe(true)
    const stamped = await ada.call('POST', '/v1/auth/update-session', { twoFactorVerifiedAt: 1 })
    expect(stamped.status).toBe(404)
    expect((await ada.status()).state).toBe('signed_in')
    const again = browser()
    await again.firstStep('ada@example.com')
    expect((await again.status()).state).toBe('pending')
  })

  test('a program is not let into a workspace that requires it by someone without it', async () => {
    const { browser, store } = worldOf(kind)
    const owner = browser()
    await owner.turnOn('ada@example.com')
    const workspace = (await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
    const held = await store.get('workspaces', workspace.id, workspace.id)
    if (held) await store.put('workspaces', { ...held, plan: { ...held.plan, id: 'pro', name: 'Pro' } })
    expect((await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'linus@example.com', role: 'admin' })).status).toBe(200)
    const linus = browser()
    await linus.firstStep('linus@example.com')
    expect(await joinedInvitations(linus.call)).toEqual([200])
    const inside = { 'x-workspace': workspace.id }
    const encoded = (bytes: Uint8Array) =>
      btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    const verifier = encoded(crypto.getRandomValues(new Uint8Array(32)))
    const challenge = encoded(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))
    const redirect = 'http://localhost:50000/callback'
    const client = (await linus.call('POST', API_PATHS.DASHBOARD_OAUTH_REGISTER, { client_name: 'Tool', redirect_uris: [redirect] })).body
    const authorized = await app_authorize(linus, client.client_id, redirect, challenge)
    const view = await linus.call('GET', `${API_PATHS.DASHBOARD_OAUTH_REQUEST}?request=${encodeURIComponent(authorized)}`, undefined, inside)
    expect(view.body.workspaces.find((entry: any) => entry.id === workspace.id)).toMatchObject({ allowed: true })
    const decided = await linus.call('POST', API_PATHS.DASHBOARD_OAUTH_DECISION, { request: authorized, workspaceId: workspace.id, access: 'full', allow: true }, inside)
    expect(decided.status).toBe(200)
    const code = new URL(decided.body.redirect).searchParams.get('code') ?? ''
    expect(code).not.toBe('')

    expect((await owner.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, { requireTwoFactor: true })).status).toBe(200)
    const exchanged = await linus.call('POST', API_PATHS.DASHBOARD_OAUTH_TOKEN, {
      grant_type: 'authorization_code',
      code,
      code_verifier: verifier,
      client_id: client.client_id,
      redirect_uri: redirect,
    })
    expect(exchanged.status).toBe(400)
    expect(exchanged.body.error).toBe('invalid_grant')

    const later = await app_authorize(linus, client.client_id, redirect, challenge)
    const shut = await linus.call('GET', `${API_PATHS.DASHBOARD_OAUTH_REQUEST}?request=${encodeURIComponent(later)}`, undefined, inside)
    expect(shut.body.workspaces.find((entry: any) => entry.id === workspace.id)).toMatchObject({ allowed: false })
  })

  test('a program sign-in reads two-factor from the account, not from the copy on the membership', async () => {
    const { browser, store } = worldOf(kind)
    const ada = browser()
    await ada.turnOn('ada@example.com')
    const workspace = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
    const inside = { 'x-workspace': workspace.id }
    expect((await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE_SECURITY, { requireTwoFactor: true })).status).toBe(200)
    const encoded = (bytes: Uint8Array) =>
      btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    const verifier = encoded(crypto.getRandomValues(new Uint8Array(32)))
    const challenge = encoded(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))
    const redirect = 'http://localhost:50000/callback'
    const client = (await ada.call('POST', API_PATHS.DASHBOARD_OAUTH_REGISTER, { client_name: 'Tool', redirect_uris: [redirect] })).body
    const request = await app_authorize(ada, client.client_id, redirect, challenge)
    const decided = await ada.call('POST', API_PATHS.DASHBOARD_OAUTH_DECISION, { request, workspaceId: workspace.id, access: 'full', allow: true }, inside)
    expect(decided.status).toBe(200)
    const [member] = await store.findMany('members', 'email', 'ada@example.com')
    if (member) await store.adjust('members', member.workspaceId, member.id, { at: Date.now(), set: { twoFactor: false } })
    const exchanged = await browser().call('POST', API_PATHS.DASHBOARD_OAUTH_TOKEN, {
      grant_type: 'authorization_code',
      code: new URL(decided.body.redirect).searchParams.get('code') ?? '',
      code_verifier: verifier,
      client_id: client.client_id,
      redirect_uri: redirect,
    })
    expect(exchanged.status).toBe(200)
  })

  test('with programs asked, a program sign-in takes a code and its key lasts one hour', async () => {
    const { browser, codeOf, clock, store } = worldOf(kind)
    const ada = browser()
    const { secret } = await ada.turnOn('ada@example.com')
    const workspace = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
    const inside = { 'x-workspace': workspace.id }
    expect((await ada.status()).programs).toBe(false)

    const bare = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_PROGRAMS, { on: true })
    expect(bare.status).toBe(400)
    const shapeless = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_PROGRAMS, { on: 'yes', code: await codeOf(secret) })
    expect(shapeless.status).toBe(400)
    expect((await ada.status()).programs).toBe(false)
    const on = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_PROGRAMS, { on: true, code: await codeOf(secret) })
    expect(on.status).toBe(200)
    expect(on.body).toEqual({ programs: true })
    expect((await ada.status()).programs).toBe(true)
    clock.ahead += MINUTE

    const encoded = (bytes: Uint8Array) =>
      btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    const verifier = encoded(crypto.getRandomValues(new Uint8Array(32)))
    const challenge = encoded(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))
    const redirect = 'http://localhost:50000/callback'
    const client = (await ada.call('POST', API_PATHS.DASHBOARD_OAUTH_REGISTER, { client_name: 'Tool', redirect_uris: [redirect] })).body
    const signIn = async (code?: string) => {
      const request = await app_authorize(ada, client.client_id, redirect, challenge)
      const view = await ada.call('GET', `${API_PATHS.DASHBOARD_OAUTH_REQUEST}?request=${encodeURIComponent(request)}`, undefined, inside)
      const decided = await ada.call(
        'POST',
        API_PATHS.DASHBOARD_OAUTH_DECISION,
        { request, workspaceId: workspace.id, access: 'full', allow: true, ...(code === undefined ? {} : { code }) },
        inside,
      )
      return { view: view.body, decided }
    }
    const exchange = async (redirectTo: string) =>
      browser().call('POST', API_PATHS.DASHBOARD_OAUTH_TOKEN, {
        grant_type: 'authorization_code',
        code: new URL(redirectTo).searchParams.get('code') ?? '',
        code_verifier: verifier,
        client_id: client.client_id,
        redirect_uri: redirect,
      })

    const asked = await signIn()
    expect(asked.view.confirm).toBe(true)
    expect(asked.decided.status).toBe(422)
    const right = await codeOf(secret)
    expect((await signIn(right === '000000' ? '111111' : '000000')).decided.status).toBe(422)
    const allowed = await signIn(right)
    expect(allowed.decided.status).toBe(200)
    const token = await exchange(allowed.decided.body.redirect)
    expect(token.status).toBe(200)
    expect(token.body).toMatchObject({ token_type: 'Bearer', scope: 'full', expires_in: 3600 })
    const withKey = { authorization: `Bearer ${token.body.access_token}` }
    expect((await browser().call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, withKey)).status).toBe(200)
    const listed = await ada.call('GET', API_PATHS.DASHBOARD_API_KEYS, undefined, inside)
    expect(listed.body.data.map((key: any) => key.name)).toContain('Tool, for one hour')

    const minted = await browser().call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'kept', access: 'full' }, withKey)
    expect(minted.status).toBe(200)
    const mintedKey = { authorization: `Bearer ${minted.body.token}` }
    clock.ahead += 59 * MINUTE
    expect((await browser().call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, withKey)).status).toBe(200)
    expect((await browser().call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, mintedKey)).status).toBe(200)
    clock.ahead += 2 * MINUTE
    const over = await browser().call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, withKey)
    expect(over.status).toBe(401)
    expect(over.headers.get('www-authenticate')).toStartWith('Bearer resource_metadata="')
    expect((await browser().call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, mintedKey)).status).toBe(401)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_API_KEYS, undefined, inside)).body.data).toEqual([])

    clock.ahead += MINUTE
    const second = await signIn(await codeOf(secret))
    const secondToken = await exchange(second.decided.body.redirect)
    clock.ahead += 61 * MINUTE
    expect((await ada.call('GET', API_PATHS.DASHBOARD_API_KEYS, undefined, inside)).body.data).toEqual([])
    expect(await store.find('api_keys', 'hash', 'nothing')).toBeNull()
    expect((await browser().call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, { authorization: `Bearer ${secondToken.body.access_token}` })).status).toBe(401)

    const off = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_PROGRAMS, { on: false, code: await codeOf(secret) })
    expect(off.status).toBe(200)
    expect((await ada.status()).programs).toBe(false)
    const free = await signIn()
    expect(free.view.confirm).toBe(false)
    expect(free.decided.status).toBe(200)
    const lasting = await exchange(free.decided.body.redirect)
    expect(lasting.body.expires_in).toBeUndefined()
    clock.ahead += 3 * 60 * MINUTE
    expect((await browser().call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, { authorization: `Bearer ${lasting.body.access_token}` })).status).toBe(200)
  })

  test('programs cannot be asked without two-factor, and turning two-factor off ends it', async () => {
    const { browser, codeOf, clock } = worldOf(kind)
    const ada = browser()
    await ada.firstStep('ada@example.com')
    const early = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_PROGRAMS, { on: true, code: '123456' })
    expect(early.status).toBe(409)
    expect(early.body.code).toBe('two_factor_off')
    const setup = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code: await codeOf(setup.body.secret) })
    clock.ahead += MINUTE
    await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_PROGRAMS, { on: true, code: await codeOf(setup.body.secret) })
    expect((await ada.status()).programs).toBe(true)
    clock.ahead += MINUTE
    await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_DISABLE, { code: await codeOf(setup.body.secret) })
    expect((await ada.status()).programs).toBe(false)
    const key = await ada.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'ci', access: 'full' })
    const viaKey = await browser().call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_PROGRAMS, { on: false }, { authorization: `Bearer ${key.body.token}` })
    expect(viaKey.status).toBe(401)
  })

  test('the copy of who has it on, kept on each membership, follows the person', async () => {
    const { browser, store, codeOf } = worldOf(kind)
    const ada = browser()
    const { secret } = await ada.turnOn('ada@example.com')
    const memberOf = async () => (await store.findMany('members', 'email', 'ada@example.com'))[0]
    expect((await memberOf())?.twoFactor).toBe(true)
    const row = await memberOf()
    if (row) await store.adjust('members', row.workspaceId, row.id, { at: Date.now(), set: { twoFactor: false } })
    expect((await memberOf())?.twoFactor).toBe(false)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
    expect((await memberOf())?.twoFactor).toBe(true)
    await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_DISABLE, { code: await codeOf(secret) })
    expect((await memberOf())?.twoFactor).toBe(false)
  })

  test('an operator can turn it off for someone who lost everything, which signs them out', async () => {
    const { browser, auth, store, noticesTo } = worldOf(kind)
    const ada = browser()
    await ada.turnOn('ada@example.com')
    expect(await auth.resetTwoFactor('nobody@example.com')).toBe(false)
    expect(await auth.resetTwoFactor(' Ada@Example.com ')).toBe(true)
    expect(noticesTo('ada@example.com', DASHBOARD_TWO_FACTOR_OFF_LETTER.subject)).toHaveLength(1)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
    const back = browser()
    await back.firstStep('ada@example.com')
    expect((await back.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
    expect(await back.status()).toMatchObject({ enabled: false, backupCodes: 0 })
    expect((await store.findMany('members', 'email', 'ada@example.com')).map((row) => row.twoFactor)).toEqual([false])
    expect(await auth.resetTwoFactor('ada@example.com')).toBe(false)
  })

  test('a password is a first step too, and changing it keeps the session through the second', async () => {
    const { browser, auth, codeOf } = worldOf(kind, { AUTH_PASSWORDS: 'on' })
    await auth.createUser({ email: 'ada@example.com', password: PASSWORD })
    const ada = browser()
    const first = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, { email: 'ada@example.com', password: PASSWORD })
    expect(first.status).toBe(200)
    const setup = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    expect((await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code: await codeOf(setup.body.secret) })).status).toBe(200)

    const next = `${PASSWORD}-next`
    const changed = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_CHANGE_PASSWORD, {
      currentPassword: PASSWORD,
      newPassword: next,
      revokeOtherSessions: true,
    })
    expect(changed.status).toBe(200)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
    expect((await ada.status()).state).toBe('signed_in')

    const again = browser()
    const half = await again.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, { email: 'ada@example.com', password: next })
    expect(half.status).toBe(200)
    expect((await again.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
    expect((await again.status()).state).toBe('pending')
    const stuck = await again.call('POST', API_PATHS.DASHBOARD_AUTH_CHANGE_PASSWORD, {
      currentPassword: next,
      newPassword: `${next}-2`,
      revokeOtherSessions: true,
    })
    expect(stuck.status).toBe(403)
  })

  test('the password of the review account is a first step too, and can be given again while the second waits', async () => {
    const pair = { email: 'reviewer@example.com', password: 'a-long-password-for-reviewers-only' }
    const { browser, codeOf } = worldOf(kind, { REVIEW_EMAIL: pair.email, REVIEW_PASSWORD: pair.password })
    const first = browser()
    expect((await first.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_REVIEW, pair)).status).toBe(200)
    expect((await first.status()).state).toBe('signed_in')
    const setup = await first.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    expect((await first.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code: await codeOf(setup.body.secret) })).status).toBe(200)

    const again = browser()
    for (let turn = 0; turn < 2; turn += 1) {
      expect((await again.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_REVIEW, pair)).status).toBe(200)
      expect((await again.status()).state).toBe('pending')
      expect((await again.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
    }
  })
})
