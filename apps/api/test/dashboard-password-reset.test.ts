import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_RESET_MS } from '#api/constants/dashboard-host'
import { DASHBOARD_PASSWORD_RESET_LETTER } from '#api/constants/dashboard-system-mail'
import { dashboardAuthFor } from '#api/lib/dashboard/auth'
import { designInput } from '#api/lib/dashboard/design-schemas'
import { createInstanceUser, setInstancePassword } from '#api/lib/dashboard/instance'
import { dashboardPlatformFor, dashboardPortsFor } from '#api/lib/dashboard/ports'
import { dashboardStoreFor } from '#api/lib/dashboard/store'
import { systemBrandOf, systemLetterDesign } from '#api/lib/dashboard/system-mail'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardSystemMail } from '#api/types/interfaces/dashboard'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const ADA = 'ada@example.com'
const PASSWORD = 'Correct-horse-9'
const NEXT_PASSWORD = 'Another-horse-7'
const BASE: DashboardEnv = {
  AUTH_SECRET: 'a-secret-that-is-long-enough-for-tests-0123456789',
  APP_URL: APP,
  API_URL: API,
  AUTH_PASSWORDS: 'on',
  SELF_HOSTED: 'on',
}

const worldOf = (extra: DashboardEnv = {}, mails: boolean = true, gate?: Promise<void>) => {
  const env: DashboardEnv = { ...BASE, DB: sqliteD1(), ...extra }
  const sent: DashboardSystemMail[] = []
  const later: Promise<unknown>[] = []
  const running = {
    waitUntil: (work: Promise<unknown>): void => void later.push(work),
    passThroughOnException: (): void => undefined,
    props: {},
  }
  const clock = { ahead: 0 }
  const app = dashboardGroupApp({
    store: dashboardStoreFor,
    ports: (given, store) => ({
      ...dashboardPortsFor(given, store),
      now: () => Date.now() + clock.ahead,
      mail: mails
        ? async (mail) => {
            await gate
            sent.push(mail)
            return { accepted: true, detail: 'sent' }
          }
        : null,
    }),
    auth: dashboardAuthFor,
    platform: dashboardPlatformFor,
  })
  let browsers = 0

  const browser = () => {
    browsers += 1
    const from = `203.0.113.${browsers}`
    const jar = new Map<string, string>()
    const call = async (method: string, path: string, body?: unknown) => {
      const answer = await app.fetch(
        new Request(`${API}${path}`, {
          method,
          redirect: 'manual',
          headers: {
            origin: APP,
            'cf-connecting-ip': from,
            ...(body === undefined ? {} : { 'content-type': 'application/json' }),
            ...(jar.size ? { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') } : {}),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        }),
        env,
        gate ? running : undefined,
      )
      for (const cookie of answer.headers.getSetCookie()) {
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
      return { status: answer.status, body: parsed }
    }
    const ask = (email: string) => call('POST', API_PATHS.DASHBOARD_SIGN_IN_PASSWORD_RESET, { email })
    const read = (token: string) =>
      call('GET', `${API_PATHS.DASHBOARD_SIGN_IN_PASSWORD_RESET}?token=${encodeURIComponent(token)}`)
    const choose = (token: string, password: string) =>
      call('PATCH', API_PATHS.DASHBOARD_SIGN_IN_PASSWORD_RESET, { token, password })
    const withPassword = (email: string, password: string) =>
      call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, { email, password })
    return { call, ask, read, choose, withPassword }
  }

  const tokenIn = (mail: DashboardSystemMail | undefined): string => {
    const link = /https?:\/\/\S+token=[^\s"<]+/.exec(mail?.text ?? '')?.[0] ?? ''
    return link ? (new URL(link).searchParams.get('token') ?? '') : ''
  }

  return { env, sent, later, clock, browser, tokenIn }
}

describe('a forgotten password on a server of one\'s own', () => {
  test('is replaced through a link mailed to the address, which works once', async () => {
    const { env, sent, browser, tokenIn } = worldOf()
    expect((await createInstanceUser(env, { email: ADA, password: PASSWORD })).done).toBe(true)
    const session = browser()
    expect((await session.withPassword(ADA, PASSWORD)).status).toBe(200)
    expect((await session.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(200)

    const visitor = browser()
    const asked = await visitor.ask(' Ada@Example.com ')
    expect(asked).toEqual({ status: 202, body: { sent: true } })
    expect(sent).toHaveLength(1)
    const [mail] = sent
    expect(mail?.to).toBe(ADA)
    expect(mail?.subject).toBe(DASHBOARD_PASSWORD_RESET_LETTER.subject)
    expect(mail?.text).toContain(`${APP}${APP_PATHS.DASHBOARD_PASSWORD_RESET}?token=`)
    expect(mail?.html).toContain('Choose a new password')
    const token = tokenIn(mail)

    expect(await visitor.read(token)).toEqual({ status: 200, body: { email: ADA } })
    const weak = await visitor.choose(token, 'short')
    expect(weak.status).toBe(422)
    expect(weak.body.code).toBe('password_weak')
    expect(weak.body.problems.length).toBeGreaterThan(0)
    expect((await browser().withPassword(ADA, PASSWORD)).status).toBe(200)

    expect(await visitor.choose(token, NEXT_PASSWORD)).toEqual({ status: 200, body: { email: ADA } })
    expect((await session.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(401)
    expect((await browser().withPassword(ADA, PASSWORD)).status).toBe(401)
    expect((await browser().withPassword(ADA, NEXT_PASSWORD)).status).toBe(200)

    const again = await visitor.choose(token, PASSWORD)
    expect(again.status).toBe(410)
    expect(again.body.code).toBe('reset_gone')
    expect((await visitor.read(token)).status).toBe(410)
    expect((await browser().withPassword(ADA, NEXT_PASSWORD)).status).toBe(200)
  })

  test('ends every earlier link when one is used, and a link when it is half an hour old', async () => {
    const { env, sent, clock, browser, tokenIn } = worldOf()
    expect((await createInstanceUser(env, { email: ADA, password: PASSWORD })).done).toBe(true)
    const visitor = browser()
    await visitor.ask(ADA)
    clock.ahead += 1000
    await visitor.ask(ADA)
    const [older, newer] = sent.map(tokenIn)
    expect(older).not.toBe(newer)
    expect((await visitor.read(older ?? '')).status).toBe(200)
    expect((await visitor.choose(newer ?? '', NEXT_PASSWORD)).status).toBe(200)
    expect((await visitor.read(older ?? '')).status).toBe(410)
    expect((await visitor.choose(older ?? '', PASSWORD)).status).toBe(410)

    clock.ahead += 2000
    await visitor.ask(ADA)
    const late = tokenIn(sent.at(-1))
    expect((await visitor.read(late)).status).toBe(200)
    clock.ahead += DASHBOARD_RESET_MS
    expect((await visitor.read(late)).status).toBe(410)
    expect((await visitor.choose(late, PASSWORD)).status).toBe(410)
  })

  test('ends a link once the password was changed another way', async () => {
    const { env, sent, browser, tokenIn } = worldOf()
    expect((await createInstanceUser(env, { email: ADA, password: PASSWORD })).done).toBe(true)
    const visitor = browser()
    await visitor.ask(ADA)
    const first = tokenIn(sent[0])
    expect((await visitor.read(first)).status).toBe(200)

    const session = browser()
    expect((await session.withPassword(ADA, PASSWORD)).status).toBe(200)
    const changed = await session.call('POST', API_PATHS.DASHBOARD_AUTH_CHANGE_PASSWORD, {
      currentPassword: PASSWORD,
      newPassword: NEXT_PASSWORD,
      revokeOtherSessions: true,
    })
    expect(changed.status).toBe(200)
    expect((await visitor.read(first)).status).toBe(410)
    expect((await visitor.choose(first, PASSWORD)).status).toBe(410)
    expect((await browser().withPassword(ADA, NEXT_PASSWORD)).status).toBe(200)

    await visitor.ask(ADA)
    const second = tokenIn(sent[1])
    expect((await visitor.read(second)).status).toBe(200)
    expect((await setInstancePassword(env, ADA, PASSWORD)).done).toBe(true)
    expect((await visitor.read(second)).status).toBe(410)
    expect((await visitor.choose(second, NEXT_PASSWORD)).status).toBe(410)
    expect((await browser().withPassword(ADA, PASSWORD)).status).toBe(200)
  })

  test('answers before it mails, so its time does not say whether an address has an account', async () => {
    const gate = Promise.withResolvers<void>()
    const { env, sent, later, browser } = worldOf({}, true, gate.promise)
    expect((await createInstanceUser(env, { email: ADA, password: PASSWORD })).done).toBe(true)
    const visitor = browser()
    expect(await visitor.ask('nobody@example.com')).toEqual({ status: 202, body: { sent: true } })
    expect(await visitor.ask(ADA)).toEqual({ status: 202, body: { sent: true } })
    expect(sent).toHaveLength(0)
    gate.resolve()
    await Promise.all(later)
    expect(sent.map((mail) => mail.to)).toEqual([ADA])
  })

  test('does not say whether an address has an account, and refuses a link that was changed', async () => {
    const { env, sent, browser, tokenIn } = worldOf()
    expect((await createInstanceUser(env, { email: ADA, password: PASSWORD })).done).toBe(true)
    const visitor = browser()
    expect(await visitor.ask('nobody@example.com')).toEqual({ status: 202, body: { sent: true } })
    expect(sent).toHaveLength(0)
    expect((await visitor.ask('not-an-address')).status).toBe(422)

    await visitor.ask(ADA)
    const token = tokenIn(sent[0])
    const [userId = '', until = '', signature = ''] = token.split('.')
    expect((await visitor.read(`${userId}.${Number(until) + 60_000}.${signature}`)).status).toBe(410)
    expect((await visitor.read(`${userId}.${until}.${signature}0`)).status).toBe(410)
    expect((await visitor.read(`someone-else.${until}.${signature}`)).status).toBe(410)
    expect((await visitor.read('')).status).toBe(410)
    expect((await visitor.choose(`${userId}.${until}`, NEXT_PASSWORD)).status).toBe(410)
    expect((await browser().withPassword(ADA, PASSWORD)).status).toBe(200)
  })

  test('mails three links to one address in a quarter of an hour, and ten from one network', async () => {
    const { env, sent, browser } = worldOf()
    expect((await createInstanceUser(env, { email: ADA, password: PASSWORD })).done).toBe(true)
    const visitor = browser()
    for (let asks = 0; asks < 3; asks += 1) expect((await visitor.ask(ADA)).status).toBe(202)
    const fourth = await browser().ask(ADA)
    expect(fourth.status).toBe(429)
    expect(fourth.body.code).toBe('too_many_attempts')
    expect(sent).toHaveLength(3)

    const flooder = browser()
    for (let asks = 0; asks < 10; asks += 1) {
      expect((await flooder.ask(`someone-${asks}@example.com`)).status).toBe(202)
    }
    expect((await flooder.ask('one-more@example.com')).status).toBe(429)
  })

  test('says so where no mail is sent, and where nobody has a password', async () => {
    const silent = worldOf({}, false)
    expect((await createInstanceUser(silent.env, { email: ADA, password: PASSWORD })).done).toBe(true)
    const off = await silent.browser().ask(ADA)
    expect(off.status).toBe(409)
    expect(off.body.code).toBe('reset_off')

    const hosted = worldOf({ AUTH_PASSWORDS: '', SELF_HOSTED: '' })
    const visitor = hosted.browser()
    expect((await visitor.ask(ADA)).status).toBe(409)
    expect((await visitor.read('a.1.b')).status).toBe(409)
    expect((await visitor.choose('a.1.b', NEXT_PASSWORD)).status).toBe(409)
    expect(hosted.sent).toHaveLength(0)
  })

  test('is a letter the product itself would take', () => {
    const brand = systemBrandOf({ appUrl: 'https://mail.example.com' })
    const checked = designInput.safeParse(systemLetterDesign(DASHBOARD_PASSWORD_RESET_LETTER, brand))
    expect(checked.success ? [] : checked.error.issues).toEqual([])
  })
})
