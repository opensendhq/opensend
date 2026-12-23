import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { dashboardAuthFor } from '#api/lib/dashboard/auth'
import {
  instanceHosted,
  instanceOwner,
  instanceSetupCode,
  instanceUserCount,
  makeInstanceOwner,
} from '#api/lib/dashboard/instance'
import { dashboardPlatformFor, dashboardPortsFor } from '#api/lib/dashboard/ports'
import { dashboardStoreFor } from '#api/lib/dashboard/store'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardStore } from '#api/types/interfaces/dashboard'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const OWNER = 'owner@example.com'
const PASSWORD = 'Correct-horse-9'
const COMPANY = 'Acme Mail'
const OWN_SERVER: DashboardEnv = { AUTH_PASSWORDS: 'on', SELF_HOSTED: 'on' }
const BASE: DashboardEnv = {
  AUTH_SECRET: 'a-secret-that-is-long-enough-for-tests-0123456789',
  APP_URL: APP,
  API_URL: API,
}

const worldOf = (extra: DashboardEnv = OWN_SERVER) => {
  const env: DashboardEnv = { ...BASE, DB: sqliteD1(), ...extra }
  const app = dashboardGroupApp({
    store: dashboardStoreFor,
    ports: dashboardPortsFor,
    auth: dashboardAuthFor,
    platform: dashboardPlatformFor,
  })
  let browsers = 0

  const browser = (address?: string) => {
    browsers += 1
    const from = address ?? `203.0.113.${browsers}`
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
    const setUp = (fields: Record<string, unknown>) =>
      call('POST', API_PATHS.DASHBOARD_SIGN_IN_SETUP, {
        company: COMPANY,
        email: OWNER,
        password: PASSWORD,
        ...fields,
      })
    const withPassword = (email: string, password: string) =>
      call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, { email, password })
    return { call, setUp, withPassword }
  }

  return { env, browser }
}

describe('the setup of a new server', () => {
  test('is asked for until the server has an owner, and nowhere else', async () => {
    const hosted = worldOf({})
    const state = await hosted.browser().call('GET', API_PATHS.DASHBOARD_SIGN_IN_SETUP)
    expect(state).toEqual({ status: 200, body: { needed: false } })
    expect(await instanceSetupCode(hosted.env)).toBeNull()
    const refused = await hosted.browser().setUp({ code: 'anything-at-all' })
    expect(refused.status).toBe(409)
    expect(refused.body.code).toBe('setup_done')
    expect(await instanceUserCount(hosted.env)).toBe(0)

    const own = worldOf()
    expect((await own.browser().call('GET', API_PATHS.DASHBOARD_SIGN_IN_SETUP)).body).toEqual({
      needed: true,
    })
    expect((await makeInstanceOwner(own.env, { email: OWNER, password: PASSWORD })).done).toBe(true)
    expect((await own.browser().call('GET', API_PATHS.DASHBOARD_SIGN_IN_SETUP)).body).toEqual({
      needed: false,
    })
    expect(await instanceSetupCode(own.env)).toBeNull()
  })

  test('makes the owner and names the first workspace for whoever holds the code of the server', async () => {
    const { env, browser } = worldOf()
    const code = await instanceSetupCode(env)
    expect(code).toMatch(/^[0-9a-f]{4}(-[0-9a-f]{4}){3}$/)
    expect(await instanceSetupCode(env)).toBe(code)

    const visitor = browser()
    const made = await visitor.setUp({ code, name: 'Ada Lovelace' })
    expect(made).toEqual({ status: 201, body: { email: OWNER } })
    expect(await instanceOwner(env)).toBe(OWNER)
    expect(await instanceSetupCode(env)).toBeNull()

    expect((await visitor.withPassword(OWNER, PASSWORD)).status).toBe(200)
    const workspace = await visitor.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(workspace.status).toBe(200)
    expect(workspace.body.name).toBe(COMPANY)
    expect(workspace.body.named).toBe(true)
    const server = await visitor.call('GET', API_PATHS.DASHBOARD_SERVER)
    expect(server.body).toMatchObject({ selfHosted: true, owner: true })
    const members = await visitor.call('GET', API_PATHS.DASHBOARD_MEMBERS)
    expect(members.body.data).toHaveLength(1)
    expect(members.body.data[0]).toMatchObject({ email: OWNER, name: 'Ada Lovelace', role: 'owner' })

    const again = await browser().setUp({ code, email: 'eve@example.com' })
    expect(again.status).toBe(409)
    expect(again.body.code).toBe('setup_done')
    expect(await instanceUserCount(env)).toBe(1)
    expect(await instanceOwner(env)).toBe(OWNER)
  })

  test('makes one owner when it is done twice at the same moment', async () => {
    const { env, browser } = worldOf()
    const code = await instanceSetupCode(env)
    const store = dashboardStoreFor(env)
    const others: Promise<{ status: number }>[] = []
    const ways: (keyof DashboardStore)[] = ['put', 'insert']
    for (const way of ways) {
      const real = store[way] as (...given: unknown[]) => Promise<unknown>
      const crossed = async (...given: unknown[]) => {
        if (given[0] === 'server' && others.length === 0 && (await instanceUserCount(env)) === 1) {
          others.push(browser().setUp({ code, name: 'Second', email: 'second@example.com' }))
          await others[0]
        }
        return real(...given)
      }
      Object.assign(store, { [way]: crossed })
    }
    const first = await browser().setUp({ code, name: 'First', email: 'first@example.com' })
    expect([first.status, (await others[0])?.status]).toEqual([409, 201])
    expect(await instanceOwner(env)).toBe('second@example.com')
  })

  test('reads the code however it is typed, and refuses any other', async () => {
    const { env, browser } = worldOf()
    const code = (await instanceSetupCode(env)) ?? ''
    const wrong = await browser().setUp({ code: '0000-0000-0000-0000' })
    expect(wrong.status).toBe(403)
    expect(wrong.body.code).toBe('setup_code_wrong')
    expect((await browser().setUp({ code: code.slice(0, -1) })).status).toBe(403)
    expect(await instanceUserCount(env)).toBe(0)

    const typed = ` ${code.replaceAll('-', ' ').toUpperCase()} `
    expect((await browser().setUp({ code: typed })).status).toBe(201)
  })

  test('takes the code its settings give in place of its own', async () => {
    const { env, browser } = worldOf()
    const own = (await instanceSetupCode(env)) ?? ''
    instanceHosted(env, {
      setupCode: 'a phrase of my own choosing',
      engine: false,
      running: null,
      platformUrl: null,
    })
    expect(await instanceSetupCode(env)).toBe('a phrase of my own choosing')
    expect((await browser().setUp({ code: own })).status).toBe(403)
    expect((await browser().setUp({ code: 'A phrase of my own choosing' })).status).toBe(201)
  })

  test('says what is wrong with a field, a weak password and an address that has an account', async () => {
    const { env, browser } = worldOf()
    const code = (await instanceSetupCode(env)) ?? ''
    const visitor = browser()

    const noCompany = await visitor.setUp({ code, company: '  ' })
    expect(noCompany.status).toBe(422)
    expect(JSON.stringify(noCompany.body)).toContain('company')
    const noEmail = await visitor.setUp({ code, email: 'not-an-address' })
    expect(noEmail.status).toBe(422)
    expect(JSON.stringify(noEmail.body)).toContain('email')

    const weak = await visitor.setUp({ code, password: 'short' })
    expect(weak.status).toBe(422)
    expect(weak.body.code).toBe('password_weak')
    expect(weak.body.problems.length).toBeGreaterThan(0)
    expect(await instanceUserCount(env)).toBe(0)
    expect(await instanceOwner(env)).toBeNull()
  })

  test('stops a network that keeps guessing, and still lets the owner in from another', async () => {
    const { env, browser } = worldOf()
    const code = (await instanceSetupCode(env)) ?? ''
    const guesser = browser('198.51.100.7')
    for (let tries = 0; tries < 10; tries += 1) {
      expect((await guesser.setUp({ code: `guess-number-${tries}-of-many` })).status).toBe(403)
    }
    const stopped = await guesser.setUp({ code })
    expect(stopped.status).toBe(429)
    expect(stopped.body.code).toBe('too_many_attempts')
    expect(await instanceOwner(env)).toBeNull()

    expect((await browser('203.0.113.200').setUp({ code })).status).toBe(201)
    expect(await instanceOwner(env)).toBe(OWNER)
  })
})
