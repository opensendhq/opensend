import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_CLIENT_ADDRESS_HEADER } from '#api/constants/dashboard'
import {
  DASHBOARD_KNOWN_NETWORK_MS,
  DASHBOARD_PASSWORD_ACCOUNT_ATTEMPTS,
  DASHBOARD_PASSWORD_ATTEMPTS,
} from '#api/constants/dashboard-auth'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { passwordAdmitted } from '#api/lib/dashboard/auth-throttle'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const OWNER = 'owner@example.com'
const PASSWORD = 'Correct-horse-9'
const NEXT_PASSWORD = 'Another-horse-7'
const WINDOW = 15 * 60_000
const START = 1_900_000_000_000 - (1_900_000_000_000 % WINDOW)

const from = (address: string): Request =>
  new Request(`${API}${API_PATHS.DASHBOARD_AUTH}/sign-in/email`, {
    headers: { [DASHBOARD_CLIENT_ADDRESS_HEADER]: address },
  })

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}

describe.each(Object.keys(STORES))('guessing a password on the %s store', (kind) => {
  let store: DashboardStore
  const clock = { now: START }
  const ports: DashboardPorts = { ...dashboardPorts(), now: () => clock.now }
  const tried = (email: string, address: string) => passwordAdmitted(store, ports, email, from(address))

  beforeEach(() => {
    store = STORES[kind]!()
    clock.now = START
  })

  test('stops for one account after enough tries, however many networks they come from', async () => {
    for (let index = 0; index < DASHBOARD_PASSWORD_ACCOUNT_ATTEMPTS; index += 1) {
      expect(await tried(OWNER, `198.51.${Math.floor(index / 200)}.${index % 200}`)).toBe(true)
    }
    expect(await tried(OWNER, '203.0.113.7')).toBe(false)
    expect(await tried('ada@example.com', '203.0.113.7')).toBe(true)
    clock.now += WINDOW
    expect(await tried(OWNER, '203.0.113.7')).toBe(true)
  })

  test('one network cannot use up the tries of an account by itself', async () => {
    for (let index = 0; index < DASHBOARD_PASSWORD_ACCOUNT_ATTEMPTS * 2; index += 1) {
      await tried(OWNER, '198.51.100.1')
    }
    expect(await tried(OWNER, '198.51.100.1')).toBe(false)
    expect(await tried(OWNER, '203.0.113.7')).toBe(true)
  })

  test('counts every address of one IPv6 network as one visitor', async () => {
    const addresses = Array.from(
      { length: DASHBOARD_PASSWORD_ATTEMPTS },
      (_, index) => `2001:db8::${index + 1}:b:c:d`,
    )
    for (const address of addresses) expect(await tried(OWNER, address)).toBe(true)
    expect(await tried(OWNER, '2001:db8::ffff:b:c:d')).toBe(false)
    expect(await tried(OWNER, '2001:db8:0:1::1')).toBe(true)
  })
})

const serverWorld = async (extra: DashboardEnv = { AUTH_PASSWORDS: 'on', SELF_HOSTED: 'on' }) => {
  const db = sqliteD1()
  const env: DashboardEnv = {
    AUTH_SECRET: 'a-secret-that-is-long-enough-for-tests-0123456789',
    APP_URL: APP,
    API_URL: API,
    AUTH_DEV_CODES: 'on',
    DB: db,
    ...extra,
  }
  const clock = { now: Date.now() }
  const store = d1DashboardStore(db)
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    passwords: env.AUTH_PASSWORDS === 'on',
    now: () => clock.now,
  }
  const auth = createDashboardAuth(env, store, ports)
  if (!auth) throw new Error('sign-in is off in this world')
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => auth,
    platform: () => null,
  })
  const sent = async (path: string, address: string, body: unknown) => {
    await db.prepare('DELETE FROM auth_rate_limits').run()
    const answer = await app.fetch(
      new Request(`${API}${path}`, {
        method: 'POST',
        headers: {
          origin: APP,
          'content-type': 'application/json',
          [DASHBOARD_CLIENT_ADDRESS_HEADER]: address,
        },
        body: JSON.stringify(body),
      }),
      env,
    )
    return answer.status
  }
  return {
    auth,
    clock,
    sent,
    signIn: (address: string, password = PASSWORD) =>
      sent(API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, address, { email: OWNER, password }),
    guessedByStrangers: async () => {
      for (let index = 0; index < DASHBOARD_PASSWORD_ACCOUNT_ATTEMPTS; index += 1) {
        await passwordAdmitted(store, ports, OWNER, from(`198.51.100.${index}`))
      }
    },
    marks: async () =>
      (await db.prepare('SELECT id FROM auth_verifications').all<{ id: string }>()).results.length,
  }
}

const ownedWorld = async () => {
  const world = await serverWorld()
  const owner = await world.auth.createUser({ email: OWNER, password: PASSWORD, name: 'Owner' })
  if (!owner) throw new Error('the owner was not made')
  return { ...world, owner }
}

describe('the right password while an account is being guessed', () => {
  test('gets in from a network the account signed in from, and from no other', async () => {
    const { signIn, guessedByStrangers } = await ownedWorld()
    expect(await signIn('203.0.113.7')).toBe(200)
    expect(await signIn('2001:db8:7:7::1')).toBe(200)
    await guessedByStrangers()
    expect(await signIn('203.0.113.8')).toBe(429)
    expect(await signIn('203.0.113.7')).toBe(200)
    expect(await signIn('2001:db8:7:7:9:9:9:9')).toBe(200)
    expect(await signIn('2001:db8:7:8::1')).toBe(429)
  })

  test('has no more than ten tries from there', async () => {
    const { signIn, guessedByStrangers } = await ownedWorld()
    expect(await signIn('203.0.113.7')).toBe(200)
    await guessedByStrangers()
    for (let index = 1; index < DASHBOARD_PASSWORD_ATTEMPTS; index += 1) {
      expect(await signIn('203.0.113.7', `Wrong-guess-${index}`)).toBe(401)
    }
    expect(await signIn('203.0.113.7')).toBe(429)
  })

  test('a wrong password makes no network a known one', async () => {
    const { marks, signIn, guessedByStrangers } = await ownedWorld()
    expect(await signIn('203.0.113.7', 'Wrong-guess-1')).toBe(401)
    expect(await marks()).toBe(0)
    await guessedByStrangers()
    expect(await signIn('203.0.113.7')).toBe(429)
  })

  test('gets in from anywhere again once a new password is set', async () => {
    const { auth, signIn, guessedByStrangers } = await ownedWorld()
    for (let index = 0; index < DASHBOARD_PASSWORD_ATTEMPTS; index += 1) {
      expect(await signIn('203.0.113.9', `Wrong-guess-${index}`)).toBe(401)
    }
    expect(await signIn('203.0.113.9')).toBe(429)
    await guessedByStrangers()
    expect(await signIn('203.0.113.8')).toBe(429)
    expect(await auth.setPassword(OWNER, NEXT_PASSWORD)).toBe(true)
    expect(await signIn('203.0.113.8', NEXT_PASSWORD)).toBe(200)
    expect(await signIn('203.0.113.9', NEXT_PASSWORD)).toBe(200)
    expect(await signIn('203.0.113.10')).toBe(401)
    await guessedByStrangers()
    expect(await signIn('203.0.113.11', NEXT_PASSWORD)).toBe(429)
  })

  test('forgets a network after a year without a sign-in from it, and with the account', async () => {
    const { auth, clock, marks, owner, signIn, guessedByStrangers } = await ownedWorld()
    expect(await signIn('203.0.113.7')).toBe(200)
    expect(await signIn('203.0.113.7')).toBe(200)
    expect(await marks()).toBe(1)
    clock.now += DASHBOARD_KNOWN_NETWORK_MS
    await guessedByStrangers()
    expect(await signIn('203.0.113.7')).toBe(429)
    expect(await auth.removePerson(owner.id)).toBe(true)
    expect(await marks()).toBe(0)
  })

  test('nothing is remembered where nobody has a password', async () => {
    const { auth, marks, sent } = await serverWorld({})
    const path = API_PATHS.DASHBOARD_AUTH_SEND_CODE
    expect(await sent(path, '203.0.113.7', { email: OWNER, type: 'sign-in' })).toBe(200)
    const otp = auth.devCodeFor(new Request(API), OWNER)
    const proved = await sent(API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, '203.0.113.7', {
      email: OWNER,
      otp,
    })
    expect(proved).toBe(200)
    expect(await auth.userCount()).toBe(1)
    expect(await marks()).toBe(0)
  })
})
