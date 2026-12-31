import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import {
  DASHBOARD_DAY_MS,
  DASHBOARD_GLOBAL_SCOPE,
  DASHBOARD_ROLE_SCOPES,
} from '#api/constants/dashboard'
import { dashboardInvitationSigned } from '#api/constants/dashboard-auth'
import { dashboardPlanLimitsOf } from '#api/constants/dashboard-plans'
import { DASHBOARD_LIMIT_ON_SERVER } from '#api/constants/dashboard-refusals'
import { fillPath } from '#api/constants/paths'
import { PRODUCT_SITE_URL } from '#api/constants/product-config'
import { dashboardAuthFor } from '#api/lib/dashboard/auth'
import { passwordAdmitted } from '#api/lib/dashboard/auth-throttle'
import {
  createInstanceUser,
  instanceHasUser,
  instanceServer,
  instanceUserCount,
  makeInstanceOwner,
  setInstancePassword,
} from '#api/lib/dashboard/instance'
import { membersInvite, membersRemove, membersUpdate } from '#api/lib/dashboard/members'
import { ensureHome } from '#api/lib/dashboard/membership'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import {
  dashboardPlatformFor,
  dashboardPorts,
  dashboardPortsFor,
} from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { dashboardStoreFor } from '#api/lib/dashboard/store'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { joinedInvitations } from '#api/testing/invitations'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardContext,
  DashboardEnv,
  DashboardPorts,
} from '#api/types/interfaces/dashboard'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const OWNER = 'owner@example.com'
const PASSWORD = 'Correct-horse-9'
const NEXT_PASSWORD = 'Another-horse-7'
const OWN_SERVER: DashboardEnv = { AUTH_PASSWORDS: 'on', SELF_HOSTED: 'on' }
const BASE: DashboardEnv = {
  AUTH_SECRET: 'a-secret-that-is-long-enough-for-tests-0123456789',
  APP_URL: APP,
  API_URL: API,
  AUTH_DEV_CODES: 'on',
}

const onPro = async (env: DashboardEnv, workspaceId: string) => {
  const store = dashboardStoreFor(env)
  const row = await store.get('workspaces', workspaceId, workspaceId)
  await store.put('workspaces', { ...row!, plan: { ...row!.plan, id: 'pro', name: 'Pro' } })
}

const worldOf = (extra: DashboardEnv = {}) => {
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
    const askCode = (email: string) =>
      call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
    const codeShown = async (email: string): Promise<string | null> => {
      expect(await askCode(email)).toEqual({ status: 200, body: { success: true } })
      const place = `${API_PATHS.DASHBOARD_SIGN_IN_DEV_CODE}?email=${encodeURIComponent(email)}`
      return (await call('GET', place)).body.code
    }
    const withCode = async (email: string) =>
      call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp: await codeShown(email) })
    const withPassword = (email: string, password: string) =>
      call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, { email, password })
    return { call, askCode, codeShown, withCode, withPassword }
  }

  const program = (token: string) => async (method: string, path: string, body?: unknown) => {
    const answer = await app.fetch(
      new Request(`${API}${path}`, {
        method,
        headers: {
          authorization: `Bearer ${token}`,
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    )
    return { status: answer.status, body: (await answer.json().catch(() => null)) as any }
  }

  const ownerIn = async () => {
    expect((await makeInstanceOwner(env, { email: OWNER, password: PASSWORD })).done).toBe(true)
    const owner = browser()
    expect((await owner.withPassword(OWNER, PASSWORD)).status).toBe(200)
    return owner
  }

  return { env, browser, program, ownerIn }
}

const tokenOf = (url: string): string => new URL(url).searchParams.get('token') ?? ''

const invitationPath = (token: string): string =>
  `${API_PATHS.DASHBOARD_SIGN_IN_INVITATION}?token=${encodeURIComponent(token)}`

describe('signing in with a password', () => {
  test('is off unless the server turns it on', async () => {
    const { env, browser } = worldOf()
    const visitor = browser()
    const options = await visitor.call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)
    expect(options.body.password).toBe(false)
    expect((await createInstanceUser(env, { email: OWNER, password: PASSWORD })).done).toBe(true)
    const refused = await visitor.withPassword(OWNER, PASSWORD)
    expect(refused.status).toBeGreaterThanOrEqual(400)
    expect((await visitor.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(401)
  })

  test('the sign-in page asks to agree to our terms on our cloud only', async () => {
    const cloud = await worldOf().browser().call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)
    expect(cloud.body.terms).toBe(true)
    const own = await worldOf(OWN_SERVER).browser().call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)
    expect(own.body.terms).toBe(false)
  })

  test('the owner made at setup signs in, and nobody can make an account with a password', async () => {
    const { env, browser } = worldOf({ AUTH_PASSWORDS: 'on' })
    expect(await instanceUserCount(env)).toBe(0)
    const made = await createInstanceUser(env, { email: ' Owner@Example.com ', password: PASSWORD })
    expect(made).toEqual({ done: true, problems: [] })
    expect(await instanceUserCount(env)).toBe(1)

    const owner = browser()
    const options = await owner.call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)
    expect(options.body.password).toBe(true)
    expect((await owner.withPassword(OWNER, 'Wrong-horse-1')).status).toBe(401)
    expect((await owner.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(401)
    expect((await owner.withPassword('OWNER@example.com', PASSWORD)).status).toBe(200)
    const account = await owner.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
    expect(account.status).toBe(200)
    expect(JSON.stringify(account.body)).toContain(OWNER)
    const workspace = await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(workspace.status).toBe(200)
    const members = await owner.call('GET', API_PATHS.DASHBOARD_MEMBERS)
    expect(members.body.data).toHaveLength(1)
    expect(members.body.data[0]).toMatchObject({ email: OWNER, role: 'owner' })

    const stranger = browser()
    const signedUp = await stranger.call('POST', `${API_PATHS.DASHBOARD_AUTH}/sign-up/email`, {
      email: 'eve@example.com',
      password: PASSWORD,
      name: 'Eve',
    })
    expect(signedUp.status).toBeGreaterThanOrEqual(400)
    expect(await instanceUserCount(env)).toBe(1)
    expect((await stranger.withPassword('eve@example.com', PASSWORD)).status).toBe(401)
  })

  test('a weak password, a bad address and a taken address are refused with what is wrong', async () => {
    const { env } = worldOf({ AUTH_PASSWORDS: 'on' })
    const weak = await createInstanceUser(env, { email: OWNER, password: 'short' })
    expect(weak.done).toBe(false)
    expect(weak.problems.length).toBeGreaterThan(1)
    expect(weak.problems.join(' ')).not.toContain('short')
    const bad = await createInstanceUser(env, { email: 'not an address', password: PASSWORD })
    expect(bad).toMatchObject({ done: false })
    expect(bad.problems.join(' ')).toContain('not an address')
    expect(await instanceUserCount(env)).toBe(0)
    expect((await createInstanceUser(env, { email: OWNER, password: PASSWORD })).done).toBe(true)
    const again = await createInstanceUser(env, { email: 'OWNER@example.com', password: PASSWORD })
    expect(again.done).toBe(false)
    expect(again.problems.join(' ')).toContain('already has an account')
    expect(await instanceUserCount(env)).toBe(1)
  })

  test('a new password replaces the old one and signs every session out', async () => {
    const { env, browser } = worldOf({ AUTH_PASSWORDS: 'on' })
    await createInstanceUser(env, { email: OWNER, password: PASSWORD })
    const first = browser()
    expect((await first.withPassword(OWNER, PASSWORD)).status).toBe(200)
    expect((await first.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(200)

    expect((await setInstancePassword(env, OWNER, 'weak')).done).toBe(false)
    expect((await setInstancePassword(env, 'nobody@example.com', NEXT_PASSWORD)).done).toBe(false)
    expect(await setInstancePassword(env, OWNER, NEXT_PASSWORD)).toEqual({ done: true, problems: [] })
    expect((await first.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(401)
    const second = browser()
    expect((await second.withPassword(OWNER, PASSWORD)).status).toBe(401)
    expect((await second.withPassword(OWNER, NEXT_PASSWORD)).status).toBe(200)
    expect((await second.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(200)
  })

  test('guessing is stopped after a few tries, even with the right password next', async () => {
    const { env, browser } = worldOf({ AUTH_PASSWORDS: 'on' })
    await createInstanceUser(env, { email: OWNER, password: PASSWORD })
    const guesser = browser('198.51.100.7')
    const answers: number[] = []
    for (let attempt = 0; attempt < 8; attempt += 1) {
      answers.push((await guesser.withPassword(OWNER, `Wrong-horse-${attempt}`)).status)
    }
    expect(answers.slice(0, 3)).toEqual([401, 401, 401])
    expect(answers.at(-1)).toBe(429)
    expect((await guesser.withPassword(OWNER, PASSWORD)).status).toBe(429)
  })

  test('one network that guesses does not lock the owner out from another', async () => {
    const store = memoryDashboardStore()
    const ports = dashboardPorts()
    const from = (address: string): Request =>
      new Request(API, { headers: { 'cf-connecting-ip': address } })
    const tries: boolean[] = []
    for (let attempt = 0; attempt < 11; attempt += 1) {
      tries.push(await passwordAdmitted(store, ports, OWNER, from('198.51.100.7')))
    }
    expect(tries.slice(0, 10).every(Boolean)).toBe(true)
    expect(tries.at(-1)).toBe(false)
    expect(await passwordAdmitted(store, ports, OWNER, from('203.0.113.200'))).toBe(true)
    expect(await passwordAdmitted(store, ports, 'ada@example.com', from('198.51.100.7'))).toBe(true)

    const sprayed: boolean[] = []
    for (let attempt = 0; attempt < 31; attempt += 1) {
      sprayed.push(
        await passwordAdmitted(store, ports, `person${attempt}@example.com`, from('192.0.2.44')),
      )
    }
    expect(sprayed.slice(0, 30).every(Boolean)).toBe(true)
    expect(sprayed.at(-1)).toBe(false)
  })
})

describe('a server closed to new accounts', () => {
  test('sends no code to a stranger, and lets in the owner and whoever was invited', async () => {
    const { env, browser } = worldOf({ AUTH_PASSWORDS: 'on', AUTH_SIGN_UPS: 'closed' })
    const stranger = browser()
    expect(await stranger.codeShown('eve@example.com')).toBeNull()
    const guessed = await stranger.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, {
      email: 'eve@example.com',
      otp: '000000',
    })
    expect(guessed.status).toBe(400)
    expect(await instanceUserCount(env)).toBe(0)

    expect((await createInstanceUser(env, { email: OWNER, password: PASSWORD })).done).toBe(true)
    const owner = browser()
    expect((await owner.withCode(OWNER)).status).toBe(200)
    const home = await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    await onPro(env, home.body.id)
    const invited = await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, {
      email: 'grace@example.com',
      role: 'member',
    })
    expect(invited.status).toBe(200)

    const grace = browser()
    expect((await grace.withCode('grace@example.com')).status).toBe(200)
    expect(await instanceUserCount(env)).toBe(2)
    expect(await joinedInvitations(grace.call)).toEqual([200])
    const joined = await grace.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(joined.body.id).toBe(home.body.id)
    expect(await browser().codeShown('mallory@example.com')).toBeNull()
    expect(await instanceUserCount(env)).toBe(2)
  })

  test('is the choice of the server: where nothing says closed, anyone may ask for a code', async () => {
    const { env, browser } = worldOf()
    expect((await browser().withCode('ada@example.com')).status).toBe(200)
    expect(await instanceUserCount(env)).toBe(1)
  })
})

describe('where the docs links of a server lead', () => {
  const store = memoryDashboardStore()
  const siteOf = (env: DashboardEnv): string | null => dashboardPortsFor(env, store).siteUrl

  test('a site address of its own wins, and without one a hosted API names the app', () => {
    expect(siteOf({ APP_URL: 'https://app.example.com/', SITE_URL: 'https://example.com/' })).toBe('https://example.com')
    expect(siteOf({ APP_URL: 'https://app.example.com/' })).toBe('https://app.example.com')
    expect(siteOf({})).toBeNull()
  })

  test('a server of one\'s own ships no docs, so its links lead to the public ones', () => {
    expect(siteOf({ APP_URL: 'https://mail.example.com', SELF_HOSTED: 'on' })).toBe(PRODUCT_SITE_URL)
    expect(siteOf({ APP_URL: 'https://mail.example.com', SELF_HOSTED: 'on', SITE_URL: 'https://docs.example.com' })).toBe('https://docs.example.com')
    expect(dashboardPortsFor({ APP_URL: 'https://mail.example.com', SELF_HOSTED: 'on' }, store).appUrl).toBe('https://mail.example.com')
  })
})

describe('plans on a server of one\'s own', () => {
  test('a new workspace gets the limits its owner set, and nothing else limits it', async () => {
    const { env, browser } = worldOf({
      AUTH_PASSWORDS: 'on',
      SELF_HOSTED: 'on',
      PLAN_LIMITS: 'members=2, transactional=100',
    })
    await createInstanceUser(env, { email: OWNER, password: PASSWORD })
    const owner = browser()
    await owner.withPassword(OWNER, PASSWORD)
    const workspace = await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(workspace.body.plan).toMatchObject({
      id: 'self_hosted',
      name: 'Self-hosted',
      stopsAtLimit: true,
    })
    const limits = Object.fromEntries(
      workspace.body.limits.map((entry: any) => [entry.id, entry.limit]),
    )
    expect(limits).toEqual({ members: 2, transactional: 100, test: 100 })

    const first = await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, {
      email: 'grace@example.com',
      role: 'member',
    })
    expect(first.status).toBe(200)
    const second = await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, {
      email: 'linus@example.com',
      role: 'member',
    })
    expect(second.status).toBe(403)
    expect(second.body.error.code).toBe('member_limit')
  })

  test('without the setting, a new workspace is on the Free plan as before', async () => {
    const { env, browser } = worldOf({ AUTH_PASSWORDS: 'on' })
    await createInstanceUser(env, { email: OWNER, password: PASSWORD })
    const owner = browser()
    await owner.withPassword(OWNER, PASSWORD)
    const workspace = await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(workspace.body.plan).toMatchObject({ id: 'free', name: 'Free', stopsAtLimit: true })
  })

  test('the limits a server is given are read one by one, and what cannot be read is named', () => {
    expect(dashboardPlanLimitsOf(undefined)).toEqual({ limits: {}, unread: [] })
    expect(dashboardPlanLimitsOf('members=10, domains=3 storage=5368709120')).toEqual({
      limits: { members: 10, domains: 3, storage: 5_368_709_120 },
      unread: [],
    })
    expect(dashboardPlanLimitsOf('members=ten seats=4 domains=3=4 contacts=-1')).toEqual({
      limits: {},
      unread: ['members=ten', 'seats=4', 'domains=3=4', 'contacts=-1'],
    })
  })
})

describe('the settings of a server of one\'s own', () => {
  test('start from what the server was given, and only its owner changes them', async () => {
    const { env, browser, program, ownerIn } = worldOf({
      ...OWN_SERVER,
      AUTH_SIGN_UPS: 'closed',
      PLAN_LIMITS: 'domains=2',
    })
    expect(await instanceServer(env)).toEqual({ saved: false, signUps: 'closed', limits: { domains: 2 } })
    const owner = await ownerIn()
    expect((await instanceServer(env)).saved).toBe(true)

    const read = await owner.call('GET', API_PATHS.DASHBOARD_SERVER)
    expect(read.status).toBe(200)
    expect(read.body).toEqual({
      object: 'server',
      selfHosted: true,
      owner: true,
      signUps: 'closed',
      limits: [
        { id: 'transactional', limit: null },
        { id: 'marketing', limit: null },
        { id: 'contacts', limit: null },
        { id: 'domains', limit: 2 },
        { id: 'members', limit: null },
      ],
    })

    const changed = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      signUps: 'open',
      limits: { members: 3, domains: null },
    })
    expect(changed.status).toBe(200)
    expect(changed.body.signUps).toBe('open')
    expect(Object.fromEntries(changed.body.limits.map((entry: any) => [entry.id, entry.limit]))).toEqual({
      transactional: null,
      marketing: null,
      contacts: null,
      domains: null,
      members: 3,
    })
    expect(await instanceServer(env)).toEqual({ saved: true, signUps: 'open', limits: { members: 3 } })

    const unknown = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { limits: { storage: 5 } })
    expect(unknown.status).toBe(422)
    expect(JSON.stringify(unknown.body)).toContain('storage')
    const negative = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { limits: { members: -1 } })
    expect(negative.status).toBe(422)
    expect(JSON.stringify(negative.body)).toContain('limits.members')

    await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'grace@example.com', role: 'admin' })
    const grace = browser()
    expect((await grace.withCode('grace@example.com')).status).toBe(200)
    const seen = await grace.call('GET', API_PATHS.DASHBOARD_SERVER)
    expect(seen.body).toMatchObject({ selfHosted: true, owner: false, signUps: 'open' })
    const tried = await grace.call('PATCH', API_PATHS.DASHBOARD_SERVER, { signUps: 'closed' })
    expect(tried.status).toBe(403)
    expect(tried.body.error.code).toBe('server_owner_only')

    const key = await owner.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Script', access: 'full' })
    const script = program(key.body.token)
    expect((await script('GET', API_PATHS.DASHBOARD_SERVER)).body).toMatchObject({ owner: false, signUps: 'open' })
    const scripted = await script('PATCH', API_PATHS.DASHBOARD_SERVER, { signUps: 'closed' })
    expect(scripted.status).toBe(403)
    expect(scripted.body.error.code).toBe('server_owner_only')
    expect((await instanceServer(env)).signUps).toBe('open')
  })

  test('do not exist where the product is hosted for you', async () => {
    const { browser } = worldOf()
    const person = browser()
    expect((await person.withCode('ada@example.com')).status).toBe(200)
    const read = await person.call('GET', API_PATHS.DASHBOARD_SERVER)
    expect(read.body).toEqual({ object: 'server', selfHosted: false, owner: false, signUps: 'open', limits: [] })
    const tried = await person.call('PATCH', API_PATHS.DASHBOARD_SERVER, { signUps: 'closed' })
    expect(tried.status).toBe(409)
    expect(tried.body.error.code).toBe('not_self_hosted')
    expect((await browser().withCode('linus@example.com')).status).toBe(200)
  })

  test('are closed to strangers until the owner opens them, and closed again when he says so', async () => {
    const { env, browser, ownerIn } = worldOf(OWN_SERVER)
    const owner = await ownerIn()
    const invitedOnly = async () =>
      (await browser().call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)).body.invitedOnly
    expect(await invitedOnly()).toBe(true)
    expect(await browser().codeShown('eve@example.com')).toBeNull()

    expect((await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { signUps: 'open' })).status).toBe(200)
    expect(await invitedOnly()).toBe(false)
    const eve = browser()
    expect((await eve.withCode('eve@example.com')).status).toBe(200)
    expect(await instanceUserCount(env)).toBe(2)
    const hers = await eve.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(hers.body.plan.id).toBe('self_hosted')
    expect((await eve.call('PATCH', API_PATHS.DASHBOARD_SERVER, { signUps: 'closed' })).status).toBe(403)

    expect((await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { signUps: 'closed' })).status).toBe(200)
    expect(await browser().codeShown('mallory@example.com')).toBeNull()
    expect(await browser().codeShown('eve@example.com')).toMatch(/^\d{6}$/)
    expect(await instanceUserCount(env)).toBe(2)
  })

  test('a changed limit reaches every workspace, the ones that exist already included', async () => {
    const { browser, ownerIn } = worldOf({ ...OWN_SERVER, AUTH_SIGN_UPS: 'open', PLAN_LIMITS: 'members=5' })
    const owner = await ownerIn()
    const eve = browser()
    expect((await eve.withCode('eve@example.com')).status).toBe(200)
    const limitsOf = async (person: typeof owner) =>
      Object.fromEntries(
        (await person.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.limits.map((entry: any) => [
          entry.id,
          entry.limit,
        ]),
      )
    expect(await limitsOf(owner)).toEqual({ members: 5 })
    expect(await limitsOf(eve)).toEqual({ members: 5 })

    const tightened = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      limits: { members: 1, contacts: 1 },
    })
    expect(tightened.status).toBe(200)
    expect(await limitsOf(owner)).toEqual({ members: 1, contacts: 1 })
    expect(await limitsOf(eve)).toEqual({ members: 1, contacts: 1 })

    const full = await eve.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'grace@example.com' })
    expect(full.status).toBe(403)
    expect(full.body.error.code).toBe('member_limit')
    expect((await eve.call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'one@example.com' })).status).toBe(200)
    const second = await eve.call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'two@example.com' })
    expect(second.status).toBe(403)
    expect(second.body.error.code).toBe('contact_limit')
    for (const { body } of [full, second]) expect(body.error.message).toBe(DASHBOARD_LIMIT_ON_SERVER.message)

    await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { limits: { members: null, contacts: null } })
    expect(await limitsOf(eve)).toEqual({})
    expect((await eve.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'grace@example.com' })).status).toBe(200)
    expect((await eve.call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'two@example.com' })).status).toBe(200)
  })

  test('a workspace on such a server can be closed by its owner', async () => {
    const { ownerIn } = worldOf(OWN_SERVER)
    const owner = await ownerIn()
    const workspace = await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const closed = await owner.call(
      'DELETE',
      `${API_PATHS.DASHBOARD_WORKSPACE}?confirm=${encodeURIComponent(workspace.body.name)}`,
    )
    expect(closed.status).toBe(200)
    expect(closed.body).toMatchObject({ object: 'workspace', deleted: true })
  })
})

describe('the owner of a server', () => {
  test('is the account the command names, and the command hands the server over', async () => {
    const { env, browser } = worldOf(OWN_SERVER)
    expect(await instanceHasUser(env, OWNER)).toBe(false)
    expect(await makeInstanceOwner(env, { email: OWNER })).toMatchObject({ done: false, made: false })
    expect(await makeInstanceOwner(env, { email: OWNER, password: 'weak' })).toMatchObject({ done: false })
    expect(await makeInstanceOwner(env, { email: 'nobody', password: PASSWORD })).toMatchObject({ done: false })
    expect(await instanceUserCount(env)).toBe(0)

    expect(await makeInstanceOwner(env, { email: OWNER, password: PASSWORD })).toEqual({
      done: true,
      problems: [],
      made: true,
      before: null,
    })
    expect(await instanceHasUser(env, ' Owner@example.com ')).toBe(true)
    expect(await makeInstanceOwner(env, { email: OWNER })).toEqual({
      done: true,
      problems: [],
      made: false,
      before: null,
    })

    expect((await createInstanceUser(env, { email: 'second@example.com', password: PASSWORD })).done).toBe(true)
    const first = browser()
    const second = browser()
    await first.withPassword(OWNER, PASSWORD)
    await second.withPassword('second@example.com', PASSWORD)
    expect((await first.call('GET', API_PATHS.DASHBOARD_SERVER)).body.owner).toBe(true)
    expect((await second.call('GET', API_PATHS.DASHBOARD_SERVER)).body.owner).toBe(false)

    expect(await makeInstanceOwner(env, { email: 'second@example.com' })).toEqual({
      done: true,
      problems: [],
      made: false,
      before: OWNER,
    })
    expect((await first.call('GET', API_PATHS.DASHBOARD_SERVER)).body.owner).toBe(false)
    expect((await second.call('GET', API_PATHS.DASHBOARD_SERVER)).body.owner).toBe(true)
    expect((await second.call('PATCH', API_PATHS.DASHBOARD_SERVER, { signUps: 'open' })).status).toBe(200)
  })
})

describe('an invitation link', () => {
  test('is given to the owner of the server alone, and lets the invited person choose a password and join', async () => {
    const { env, browser, program, ownerIn } = worldOf(OWN_SERVER)
    const owner = await ownerIn()
    const home = await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const invited = await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, {
      email: 'Grace@Example.com',
      role: 'admin',
    })
    expect(invited.status).toBe(200)
    expect(invited.body.invitationUrl.startsWith(`${APP}${APP_PATHS.DASHBOARD_INVITATION}?token=`)).toBe(true)
    const token = tokenOf(invited.body.invitationUrl)

    const listed = await owner.call('GET', API_PATHS.DASHBOARD_MEMBERS)
    expect(listed.body.data.map((member: any) => [member.email, member.invitationUrl])).toEqual([
      [OWNER, null],
      ['grace@example.com', invited.body.invitationUrl],
    ])
    const key = await owner.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Script', access: 'full' })
    const scripted = await program(key.body.token)('GET', API_PATHS.DASHBOARD_MEMBERS)
    expect(scripted.body.data.map((member: any) => member.invitationUrl)).toEqual([null, null])

    const grace = browser()
    const details = await grace.call('GET', invitationPath(token))
    expect(details.status).toBe(200)
    expect(details.body).toMatchObject({
      email: 'grace@example.com',
      workspace: home.body.name,
      role: 'admin',
      known: false,
    })
    expect(Date.parse(details.body.expiresAt) - Date.now()).toBeGreaterThan(6 * DASHBOARD_DAY_MS)

    const weak = await grace.call('POST', API_PATHS.DASHBOARD_SIGN_IN_INVITATION, { token, password: 'weak' })
    expect(weak.status).toBe(422)
    expect(weak.body.code).toBe('password_weak')
    expect(weak.body.problems.length).toBeGreaterThan(1)
    expect((await grace.call('POST', API_PATHS.DASHBOARD_SIGN_IN_INVITATION, { token })).status).toBe(422)
    expect(await instanceUserCount(env)).toBe(1)

    const accepted = await grace.call('POST', API_PATHS.DASHBOARD_SIGN_IN_INVITATION, {
      token,
      password: NEXT_PASSWORD,
      name: 'Grace Hopper',
    })
    expect(accepted).toEqual({ status: 201, body: { email: 'grace@example.com' } })
    expect(await instanceUserCount(env)).toBe(2)
    expect((await grace.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(401)
    expect((await grace.withPassword('grace@example.com', NEXT_PASSWORD)).status).toBe(200)
    const joined = await grace.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(joined.body.id).toBe(home.body.id)
    expect(joined.body.viewer).toMatchObject({ name: 'Grace Hopper', role: 'admin' })

    const after = await owner.call('GET', API_PATHS.DASHBOARD_MEMBERS)
    expect(after.body.data[1]).toMatchObject({ name: 'Grace Hopper', status: 'active', invitationUrl: null })
    expect((await grace.call('GET', invitationPath(token))).status).toBe(404)
    const again = await browser().call('POST', API_PATHS.DASHBOARD_SIGN_IN_INVITATION, {
      token,
      password: PASSWORD,
    })
    expect(again.status).toBe(404)
    expect(again.body.code).toBe('invitation_gone')

    const hers = await grace.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'linus@example.com' })
    expect(hers.status).toBe(200)
    expect(hers.body.invitationUrl).toBeNull()
    const seen = await owner.call('GET', API_PATHS.DASHBOARD_MEMBERS)
    expect(typeof seen.body.data[2].invitationUrl).toBe('string')
  })

  test('stops working when it is sent again, revoked, tampered with or seven days old', async () => {
    const { env, browser, ownerIn } = worldOf(OWN_SERVER)
    const owner = await ownerIn()
    const invited = await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'linus@example.com' })
    const first = tokenOf(invited.body.invitationUrl)
    const visitor = browser()
    expect((await visitor.call('GET', invitationPath(first))).status).toBe(200)
    expect((await visitor.call('GET', invitationPath(`${first}0`))).status).toBe(404)
    expect((await visitor.call('GET', invitationPath(first.split('.').slice(0, 2).join('.')))).status).toBe(404)
    expect((await visitor.call('GET', invitationPath(''))).status).toBe(404)

    await Bun.sleep(5)
    const member = fillPath(API_PATHS.DASHBOARD_MEMBER, { id: invited.body.id })
    const resent = await owner.call('PATCH', member, { resend: true })
    const second = tokenOf(resent.body.invitationUrl)
    expect(second).not.toBe(first)
    expect((await visitor.call('GET', invitationPath(first))).status).toBe(404)
    expect((await visitor.call('GET', invitationPath(second))).status).toBe(200)

    const store = dashboardStoreFor(env)
    const [workspaceId = '', memberId = ''] = second.split('.')
    const row = await store.get('members', workspaceId, memberId)
    const old = Date.now() - 8 * DASHBOARD_DAY_MS
    await store.put('members', { ...row!, invitedAt: old })
    const stale = [
      workspaceId,
      memberId,
      await signedWith(BASE.AUTH_SECRET ?? '', dashboardInvitationSigned(workspaceId, memberId, 'linus@example.com', old)),
    ].join('.')
    const expired = await visitor.call('GET', invitationPath(stale))
    expect(expired.status).toBe(410)
    expect(expired.body.code).toBe('invitation_expired')
    const refused = await visitor.call('POST', API_PATHS.DASHBOARD_SIGN_IN_INVITATION, {
      token: stale,
      password: PASSWORD,
    })
    expect(refused.status).toBe(410)
    const listed = await owner.call('GET', API_PATHS.DASHBOARD_MEMBERS)
    expect(listed.body.data[1]).toMatchObject({ status: 'invited', invitationUrl: null })

    const fresh = tokenOf((await owner.call('PATCH', member, { resend: true })).body.invitationUrl)
    expect((await visitor.call('GET', invitationPath(fresh))).status).toBe(200)
    expect((await owner.call('DELETE', member)).status).toBe(200)
    expect((await visitor.call('GET', invitationPath(fresh))).status).toBe(404)
    expect(await instanceUserCount(env)).toBe(1)
  })

  test('tells an address that has an account to sign in, and the invitation waits there for an answer', async () => {
    const { env, browser, ownerIn } = worldOf(OWN_SERVER)
    const owner = await ownerIn()
    const home = await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    await createInstanceUser(env, { email: 'ada@example.com', password: NEXT_PASSWORD })
    const invited = await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'ada@example.com' })
    const token = tokenOf(invited.body.invitationUrl)
    const ada = browser()
    expect((await ada.call('GET', invitationPath(token))).body.known).toBe(true)
    const tried = await ada.call('POST', API_PATHS.DASHBOARD_SIGN_IN_INVITATION, { token, password: PASSWORD })
    expect(tried.status).toBe(409)
    expect(tried.body.code).toBe('account_exists')
    expect((await ada.withPassword('ada@example.com', PASSWORD)).status).toBe(401)
    expect((await ada.withPassword('ada@example.com', NEXT_PASSWORD)).status).toBe(200)
    const workspaces = async () =>
      (await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces.map((workspace: any) => workspace.id)
    expect(await workspaces()).not.toContain(home.body.id)
    expect(await joinedInvitations(ada.call)).toEqual([200])
    expect(await workspaces()).toContain(home.body.id)
  })

  test('does not exist where nobody signs in with a password', async () => {
    const { env, browser } = worldOf()
    const person = browser()
    await person.withCode('ada@example.com')
    const home = await person.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    await onPro(env, home.body.id)
    const invited = await person.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'grace@example.com' })
    expect(invited.status).toBe(200)
    expect(invited.body.invitationUrl).toBeNull()
    expect((await person.call('GET', invitationPath('ws_1.mem_1.abc'))).status).toBe(404)
    const tried = await person.call('POST', API_PATHS.DASHBOARD_SIGN_IN_INVITATION, {
      token: 'ws_1.mem_1.abc',
      password: PASSWORD,
    })
    expect(tried.status).toBe(404)
  })
})

describe('an invitation by email', () => {
  test('is sent when it is made and again when it is sent again, and never for someone who joined', async () => {
    const store = memoryDashboardStore()
    const mailed: string[] = []
    const ports: DashboardPorts = {
      ...dashboardPorts(),
      appUrl: APP,
      mail: (message) => {
        mailed.push(message.to)
        return Promise.resolve({ accepted: true, detail: '' })
      },
    }
    const workspaceId = await ensureHome(store, ports, {
      id: 'user_test',
      name: 'Owner',
      email: OWNER,
      image: null,
    })
    const home = await store.get('workspaces', workspaceId, workspaceId)
    await store.put('workspaces', { ...home!, plan: { ...home!.plan, id: 'pro', name: 'Pro' } })
    const context: DashboardContext = {
      store,
      ports,
      actor: {
        kind: 'session',
        workspaceId,
        userId: 'user_test',
        keyId: null,
        name: 'Owner',
        email: OWNER,
        image: null,
        role: 'owner',
        scopes: DASHBOARD_ROLE_SCOPES.owner,
        domainId: null,
        mode: 'live',
      },
    }
    const invited = await runDashboardMethod(membersInvite, context, { email: 'grace@example.com' })
    expect(mailed).toEqual(['grace@example.com'])
    expect(invited.invitationUrl).toBeNull()
    const again = await runDashboardMethod(membersUpdate, context, { id: invited.id, resend: true })
    expect(mailed).toEqual(['grace@example.com', 'grace@example.com'])
    await runDashboardMethod(membersUpdate, context, { id: invited.id, role: 'viewer' })
    expect(mailed).toHaveLength(2)

    const row = await store.get('members', workspaceId, invited.id)
    await store.put('members', { ...row!, status: 'active', userId: 'user_grace' })
    const joined = await runDashboardMethod(membersUpdate, context, { id: invited.id, resend: true })
    expect(mailed).toHaveLength(2)
    expect(joined.invitedAt).toBe(again.invitedAt)
  })

  test('is mailed three times a day at most to one address and twenty from one workspace, resends counted', async () => {
    const store = memoryDashboardStore()
    const mailed: string[] = []
    const clock = { now: Date.UTC(2026, 11, 6, 9) }
    const ports: DashboardPorts = {
      ...dashboardPorts(),
      now: () => clock.now,
      appUrl: APP,
      mail: (message) => {
        mailed.push(message.to)
        return Promise.resolve({ accepted: true, detail: '' })
      },
    }
    const ownerOf = async (userId: string, email: string): Promise<DashboardContext> => {
      const workspaceId = await ensureHome(store, ports, { id: userId, name: 'Owner', email, image: null })
      const home = await store.get('workspaces', workspaceId, workspaceId)
      await store.put('workspaces', { ...home!, plan: { ...home!.plan, id: 'max', name: 'Max' } })
      return {
        store,
        ports,
        actor: {
          kind: 'session',
          workspaceId,
          userId,
          keyId: null,
          name: 'Owner',
          email,
          image: null,
          role: 'owner',
          scopes: DASHBOARD_ROLE_SCOPES.owner,
          domainId: null,
          mode: 'live',
        },
      }
    }
    const refusalOf = async (run: Promise<unknown>) => {
      try {
        await run
        return null
      } catch (cause) {
        const error = cause as { status: number; code: string; message: string }
        return { status: error.status, code: error.code, message: error.message }
      }
    }
    const owner = await ownerOf('user_owner', OWNER)
    const workspaceId = owner.actor.workspaceId

    const grace = await runDashboardMethod(membersInvite, owner, { email: 'grace@example.com' })
    await runDashboardMethod(membersUpdate, owner, { id: grace.id, resend: true })
    await runDashboardMethod(membersUpdate, owner, { id: grace.id, resend: true })
    expect(mailed).toEqual(['grace@example.com', 'grace@example.com', 'grace@example.com'])
    const fourth = await refusalOf(
      runDashboardMethod(membersUpdate, owner, { id: grace.id, resend: true, role: 'viewer' }),
    )
    expect(fourth).toMatchObject({ status: 429, code: 'rate_limited' })
    expect(fourth?.message).toContain('An address can be sent 3 invitation emails a day')
    expect((await store.get('members', workspaceId, grace.id))?.role).toBe('member')
    await runDashboardMethod(membersRemove, owner, { id: grace.id })
    const looped = await refusalOf(runDashboardMethod(membersInvite, owner, { email: 'Grace@Example.com' }))
    expect(looped).toMatchObject({ status: 429, code: 'rate_limited' })
    const kept = await store.list('members', { workspaceId, filters: { email: 'grace@example.com' }, limit: 1, offset: 0 })
    expect(kept.total).toBe(0)
    const elsewhere = await ownerOf('user_other', 'other@example.com')
    expect(await refusalOf(runDashboardMethod(membersInvite, elsewhere, { email: 'grace@example.com' }))).toMatchObject({
      code: 'rate_limited',
    })
    expect(mailed).toHaveLength(3)

    for (let index = 0; index < 17; index++) {
      await runDashboardMethod(membersInvite, owner, { email: `person${index}@example.com` })
    }
    expect(mailed).toHaveLength(20)
    const over = await refusalOf(runDashboardMethod(membersInvite, owner, { email: 'one.more@example.com' }))
    expect(over).toMatchObject({ status: 429, code: 'rate_limited' })
    expect(over?.message).toContain('A workspace can send 20 invitation emails a day')
    expect(mailed).toHaveLength(20)
    expect(await runDashboardMethod(membersInvite, elsewhere, { email: 'one.more@example.com' })).toMatchObject({
      email: 'one.more@example.com',
    })
    expect(mailed).toHaveLength(21)

    clock.now += DASHBOARD_DAY_MS
    await runDashboardMethod(membersInvite, owner, { email: 'grace@example.com' })
    expect(mailed.at(-1)).toBe('grace@example.com')
  })

  test('is not limited where no mail is sent, as on a server that hands out links', async () => {
    const store = memoryDashboardStore()
    const ports: DashboardPorts = { ...dashboardPorts(), appUrl: APP }
    const workspaceId = await ensureHome(store, ports, { id: 'user_links', name: 'Owner', email: OWNER, image: null })
    const home = await store.get('workspaces', workspaceId, workspaceId)
    await store.put('workspaces', { ...home!, plan: { ...home!.plan, id: 'max', name: 'Max' } })
    const context: DashboardContext = {
      store,
      ports,
      actor: {
        kind: 'session',
        workspaceId,
        userId: 'user_links',
        keyId: null,
        name: 'Owner',
        email: OWNER,
        image: null,
        role: 'owner',
        scopes: DASHBOARD_ROLE_SCOPES.owner,
        domainId: null,
        mode: 'live',
      },
    }
    const invited = await runDashboardMethod(membersInvite, context, { email: 'ada@example.com' })
    for (let index = 0; index < 5; index++) {
      await runDashboardMethod(membersUpdate, context, { id: invited.id, resend: true })
    }
    for (let index = 0; index < 25; index++) {
      await runDashboardMethod(membersInvite, context, { email: `link${index}@example.com` })
    }
    expect((await store.list('throttles', { workspaceId: DASHBOARD_GLOBAL_SCOPE, limit: 10, offset: 0 })).total).toBe(0)
    expect((await store.list('members', { workspaceId, limit: 50, offset: 0 })).total).toBe(27)
  })
})

describe('changing a password while signed in', () => {
  test('needs the current one and a new one that meets the rules, and signs the other sessions out', async () => {
    const { browser, ownerIn } = worldOf(OWN_SERVER)
    const owner = await ownerIn()
    const elsewhere = browser()
    expect((await elsewhere.withPassword(OWNER, PASSWORD)).status).toBe(200)

    const weak = await owner.call('POST', API_PATHS.DASHBOARD_AUTH_CHANGE_PASSWORD, {
      currentPassword: PASSWORD,
      newPassword: 'weak',
      revokeOtherSessions: true,
    })
    expect(weak.status).toBe(400)
    expect(weak.body.code).toBe('password_weak')
    const wrong = await owner.call('POST', API_PATHS.DASHBOARD_AUTH_CHANGE_PASSWORD, {
      currentPassword: 'Wrong-horse-1',
      newPassword: NEXT_PASSWORD,
      revokeOtherSessions: true,
    })
    expect(wrong.status).toBe(400)
    expect((await browser().withPassword(OWNER, PASSWORD)).status).toBe(200)

    const changed = await owner.call('POST', API_PATHS.DASHBOARD_AUTH_CHANGE_PASSWORD, {
      currentPassword: PASSWORD,
      newPassword: NEXT_PASSWORD,
      revokeOtherSessions: true,
    })
    expect(changed.status).toBe(200)
    expect((await owner.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(200)
    expect((await elsewhere.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(401)
    expect((await browser().withPassword(OWNER, PASSWORD)).status).toBe(401)
    expect((await browser().withPassword(OWNER, NEXT_PASSWORD)).status).toBe(200)

    const anonymous = await browser().call('POST', API_PATHS.DASHBOARD_AUTH_CHANGE_PASSWORD, {
      currentPassword: NEXT_PASSWORD,
      newPassword: PASSWORD,
    })
    expect(anonymous.status).toBe(401)
  })
})
