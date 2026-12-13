import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_EMAIL_CODE_WINDOW_MS,
  DASHBOARD_EMAIL_CODES_PER_HOUR,
  DASHBOARD_EMAIL_TRIES_PER_WINDOW,
} from '#api/constants/dashboard-account'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { serverRowOf } from '#api/lib/dashboard/server'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { totpCodeAt, totpStepAt } from '#api/lib/dashboard/totp'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardApiKeyRow,
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const SECRET = 'a-secret-that-is-long-enough-for-tests-0123456789'
const BASE: DashboardEnv = { AUTH_SECRET: SECRET, APP_URL: APP, API_URL: API }
const MINUTE = 60_000

beforeEach(() => {
  spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  setSystemTime()
  mock.restore()
})

const worldOf = (kind: string, changes: Partial<DashboardPorts> = {}) => {
  const db = kind === 'd1' ? sqliteD1() : undefined
  const env: DashboardEnv = { ...BASE, ...(db ? { DB: db } : {}) }
  const store: DashboardStore = db ? d1DashboardStore(db) : memoryDashboardStore()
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
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => Date.now(),
    sign: (value) => signedWith(SECRET, value),
    appUrl: APP,
    apiUrl: API,
    mail: async (mail) => {
      sent.push(mail)
      return { accepted: true, detail: '' }
    },
    ...changes,
  }
  const auth = createDashboardAuth(env, store, ports)
  if (!auth) throw new Error('sign-in is off in this world')
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => auth,
    platform: () => null,
  })
  let browsers = 0
  const codeIn = (to: string, subject: RegExp): string => {
    const mail = [...sent].reverse().find((entry) => entry.to === to && subject.test(entry.subject))
    return /\b(\d{6})\b/.exec(mail?.text ?? '')?.[1] ?? ''
  }

  const browser = () => {
    browsers += 1
    const address = `203.0.113.${browsers}`
    const jar = new Map<string, string>()
    const call = async (method: string, path: string, body?: unknown) => {
      const answer = await app.fetch(
        new Request(`${API}${path}`, {
          method,
          redirect: 'manual',
          headers: {
            origin: APP,
            'cf-connecting-ip': address,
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
    const signIn = async (email: string) => {
      const asked = await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
      expect(asked.status).toBe(200)
      const done = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, {
        email,
        otp: codeIn(email, /sign-in code/),
      })
      expect(done.status).toBe(200)
      const account = await call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      expect(account.status).toBe(200)
      return account.body.user.id as string
    }
    const open = async () => (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id as string
    const leave = (input: Record<string, string>) =>
      call('DELETE', `${API_PATHS.DASHBOARD_ACCOUNT}?${new URLSearchParams(input)}`)
    return { call, signIn, open, leave }
  }

  const twoFactorOn = async (person: ReturnType<typeof browser>): Promise<() => Promise<string>> => {
    const setup = await person.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    expect(setup.status).toBe(200)
    const code = () => totpCodeAt(setup.body.secret, totpStepAt(Date.now()))
    const enabled = await person.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code: await code() })
    expect(enabled.status).toBe(200)
    clock.ahead += 31_000
    return code
  }

  return { browser, store, ports, sent, clock, codeIn, twoFactorOn }
}

const CODE_MAIL = /is your code to sign in/

const keyRow = (name: string, workspaceId: string, personId: string | null): DashboardApiKeyRow => ({
  id: `key_${name}`,
  workspaceId,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  name,
  access: 'full',
  mode: 'live',
  hash: `hash_${name}`,
  preview: 're_...',
  lastUsedAt: null,
  domainId: null,
  domain: null,
  expiresAt: null,
  ...(personId ? { personId } : {}),
})

const keysIn = async (store: DashboardStore, workspaceId: string) =>
  (await store.list(DASHBOARD_COLLECTIONS.API_KEYS, { workspaceId, limit: 100, offset: 0 })).rows
    .map((row) => row.name)
    .sort()

for (const kind of ['memory', 'd1']) {
  describe(`changing the sign-in address, on the ${kind} store`, () => {
    test('sends a code to the new address, and takes it to move the account there', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      const id = await ada.signIn('ada@example.com')
      const workspace = await ada.open()
      const asked = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: ' Ada@Example.ORG ' })
      expect(asked.status).toBe(200)
      expect(asked.body).toMatchObject({ object: 'account', email: 'ada@example.org' })
      const expires = Date.parse(asked.body.expiresAt) - Date.now()
      expect(expires).toBeGreaterThan(DASHBOARD_EMAIL_CODE_WINDOW_MS - 1000)
      expect(expires).toBeLessThanOrEqual(2 * DASHBOARD_EMAIL_CODE_WINDOW_MS)
      const code = world.codeIn('ada@example.org', CODE_MAIL)
      expect(code).toMatch(/^\d{6}$/)

      const wrong = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL_VERIFY, {
        email: 'ada@example.org',
        code: code === '000000' ? '000001' : '000000',
      })
      expect([wrong.status, wrong.body.error.code]).toEqual([422, 'email_code'])
      const elsewhere = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL_VERIFY, {
        email: 'someone@example.org',
        code,
      })
      expect(elsewhere.body.error.code).toBe('email_code')

      const moved = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL_VERIFY, {
        email: 'ada@example.org',
        code,
      })
      expect(moved.status).toBe(200)
      expect(moved.body.user).toMatchObject({ id, email: 'ada@example.org' })
      const notice = world.sent.find((mail) => mail.to === 'ada@example.com' && /another address/.test(mail.subject))
      expect(notice?.text).toContain('ada@example.org')
      const members = await world.store.findMany(DASHBOARD_COLLECTIONS.MEMBERS, 'userId', id)
      expect(members.map((member) => member.email)).toEqual(['ada@example.org'])

      const back = world.browser()
      expect(await back.signIn('ada@example.org')).toBe(id)
      expect(await back.open()).toBe(workspace)
      const stranger = world.browser()
      expect(await stranger.signIn('ada@example.com')).not.toBe(id)
    })

    test('the code works for one window after the one it was made in, and no longer', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      world.clock.ahead += DASHBOARD_EMAIL_CODE_WINDOW_MS - (Date.now() % DASHBOARD_EMAIL_CODE_WINDOW_MS) + MINUTE
      await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: 'ada@example.org' })
      const code = world.codeIn('ada@example.org', CODE_MAIL)
      world.clock.ahead += 2 * DASHBOARD_EMAIL_CODE_WINDOW_MS
      const late = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL_VERIFY, { email: 'ada@example.org', code })
      expect(late.body.error.code).toBe('email_code')
      await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: 'ada@example.org' })
      const fresh = world.codeIn('ada@example.org', CODE_MAIL)
      world.clock.ahead += DASHBOARD_EMAIL_CODE_WINDOW_MS
      const inTime = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL_VERIFY, {
        email: 'ada@example.org',
        code: fresh,
      })
      expect(inTime.status).toBe(200)
    })

    test('refuses the address it signs in with, and one another account signs in with', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      await world.browser().signIn('grace@example.com')
      const same = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: 'ADA@example.com' })
      expect([same.status, same.body.error.code]).toEqual([409, 'email_same'])
      const taken = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: 'grace@example.com' })
      expect([taken.status, taken.body.error.code]).toEqual([409, 'email_taken'])
      const bad = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: 'not an address' })
      expect(bad.status).toBe(422)
      expect(world.sent.filter((mail) => CODE_MAIL.test(mail.subject))).toEqual([])
    })

    test('an address taken between the code and its use is not taken over', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: 'lin@example.com' })
      const code = world.codeIn('lin@example.com', CODE_MAIL)
      await world.browser().signIn('lin@example.com')
      const late = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL_VERIFY, { email: 'lin@example.com', code })
      expect([late.status, late.body.error.code]).toEqual([409, 'email_taken'])
    })

    test('asks for a two-factor code while two-factor authentication is on', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const code = await world.twoFactorOn(ada)
      const bare = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: 'ada@example.org' })
      expect([bare.status, bare.body.error.code]).toEqual([403, 'two_factor_code'])
      const wrong = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, {
        email: 'ada@example.org',
        twoFactorCode: '000000',
      })
      expect(wrong.body.error.code).toBe('two_factor_code')
      const passed = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, {
        email: 'ada@example.org',
        twoFactorCode: await code(),
      })
      expect(passed.status).toBe(200)
    })

    test('without a mail service, or when it refuses the code, nothing changes and the answer says why', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const held = world.ports.mail
      world.ports.mail = async () => ({ accepted: false, detail: 'refused' })
      const refused = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: 'ada@example.org' })
      expect([refused.status, refused.body.error.code]).toEqual([503, 'email_undelivered'])
      world.ports.mail = null
      const off = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: 'ada@example.org' })
      expect([off.status, off.body.error.code]).toEqual([503, 'account_mail_off'])
      world.ports.mail = held
      expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.user.email).toBe('ada@example.com')
    })

    test(`asks for ${DASHBOARD_EMAIL_CODES_PER_HOUR} codes an hour at most, and takes ${DASHBOARD_EMAIL_TRIES_PER_WINDOW} tries`, async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      for (let index = 0; index < DASHBOARD_EMAIL_CODES_PER_HOUR; index += 1) {
        expect((await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: 'ada@example.org' })).status).toBe(200)
      }
      const more = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: 'ada@example.org' })
      expect([more.status, more.body.error.code]).toEqual([429, 'email_codes'])
      const code = world.codeIn('ada@example.org', CODE_MAIL)
      for (let index = 0; index < DASHBOARD_EMAIL_TRIES_PER_WINDOW; index += 1) {
        const wrong = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL_VERIFY, {
          email: 'ada@example.org',
          code: code === '111111' ? '222222' : '111111',
        })
        expect(wrong.body.error.code).toBe('email_code')
      }
      const blocked = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL_VERIFY, { email: 'ada@example.org', code })
      expect([blocked.status, blocked.body.error.code]).toEqual([429, 'email_codes'])
    })
  })

  describe(`leaving a workspace, on the ${kind} store`, () => {
    const team = async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      const id = await ada.signIn('ada@example.com')
      const own = await ada.open()
      const grace = world.browser()
      const graceId = await grace.signIn('grace@example.com')
      const shared = await grace.open()
      const home = (await world.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, shared, shared))!
      await world.store.put(DASHBOARD_COLLECTIONS.WORKSPACES, { ...home, plan: { ...home.plan, id: 'max', name: 'Max' } })
      const invited = await grace.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'ada@example.com', role: 'admin' })
      await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      await world.store.putMany(DASHBOARD_COLLECTIONS.API_KEYS, [
        keyRow('ada_program', shared, id),
        keyRow('ada_at_home', own, id),
        keyRow('grace_program', shared, graceId),
        keyRow('server', shared, null),
      ])
      const path = fillPath(API_PATHS.DASHBOARD_MEMBER, { id: invited.body.id })
      return { world, grace, path, shared, own }
    }

    test('signs out the programs the person allowed there, and no other key', async () => {
      const { world, grace, path, shared, own } = await team()
      expect((await grace.call('DELETE', path)).status).toBe(200)
      expect(await keysIn(world.store, shared)).toEqual(['grace_program', 'server'])
      expect(await keysIn(world.store, own)).toEqual(['ada_at_home'])
    })

    test('a role that cannot make keys signs them out too, and one that can does not', async () => {
      const { world, grace, path, shared, own } = await team()
      expect((await grace.call('PATCH', path, { role: 'admin' })).status).toBe(200)
      expect(await keysIn(world.store, shared)).toEqual(['ada_program', 'grace_program', 'server'])
      expect((await grace.call('PATCH', path, { role: 'member' })).status).toBe(200)
      expect(await keysIn(world.store, shared)).toEqual(['grace_program', 'server'])
      expect(await keysIn(world.store, own)).toEqual(['ada_at_home'])
    })
  })

  describe(`deleting an account, on the ${kind} store`, () => {
    test('removes the person, the workspaces only they were in, their place elsewhere and what is theirs', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      const id = await ada.signIn('ada@example.com')
      const grace = world.browser()
      const graceId = await grace.signIn('grace@example.com')
      const shared = await grace.open()
      const home = await world.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, shared, shared)
      if (!home) throw new Error('no workspace')
      await world.store.put(DASHBOARD_COLLECTIONS.WORKSPACES, { ...home, plan: { ...home.plan, id: 'max', name: 'Max' } })
      expect((await grace.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'ada@example.com', role: 'admin' })).status).toBe(200)
      const account = await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      const own = account.body.workspaces.find((entry: { role: string }) => entry.role === 'owner').id
      expect(account.body.workspaces.map((entry: { id: string }) => entry.id).sort()).toEqual([own, shared].sort())
      const now = Date.now()
      await world.store.insert(DASHBOARD_COLLECTIONS.VISITS, {
        id: 'vis_ada',
        workspaceId: DASHBOARD_GLOBAL_SCOPE,
        createdAt: now,
        updatedAt: now,
        userId: id,
      } as never)
      await world.store.insert(DASHBOARD_COLLECTIONS.VISITS, {
        id: 'vis_grace',
        workspaceId: DASHBOARD_GLOBAL_SCOPE,
        createdAt: now,
        updatedAt: now,
        userId: graceId,
      } as never)
      await world.store.insert(DASHBOARD_COLLECTIONS.ACTIVITY, {
        id: 'act_ada',
        workspaceId: DASHBOARD_GLOBAL_SCOPE,
        createdAt: now,
        updatedAt: now,
        userId: id,
      } as never)
      await world.store.putMany(DASHBOARD_COLLECTIONS.API_KEYS, [
        keyRow('ada_program', shared, id),
        keyRow('grace_program', shared, graceId),
        keyRow('server', shared, null),
      ])
      await world.store.put(DASHBOARD_COLLECTIONS.CHATS, {
        id: 'cht_ada',
        workspaceId: shared,
        createdAt: now,
        updatedAt: now,
        userId: id,
        title: 'Mine',
        entries: [],
      })

      const wrong = await ada.leave({ confirm: 'someone@example.com' })
      expect([wrong.status, wrong.body.error.code]).toEqual([409, 'account_confirm'])
      const gone = await ada.leave({ confirm: 'Ada@Example.com' })
      expect(gone.status).toBe(200)
      expect(gone.body).toEqual({ object: 'account', id, deleted: true })

      expect(await world.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, own, own)).toBeNull()
      expect(await world.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, shared, shared)).not.toBeNull()
      expect(await world.store.findMany(DASHBOARD_COLLECTIONS.MEMBERS, 'userId', id)).toEqual([])
      expect((await world.store.findMany(DASHBOARD_COLLECTIONS.MEMBERS, 'userId', graceId)).length).toBe(1)
      expect((await world.store.findMany(DASHBOARD_COLLECTIONS.VISITS, 'userId', id)).length).toBe(0)
      expect((await world.store.findMany(DASHBOARD_COLLECTIONS.VISITS, 'userId', graceId)).length).toBe(1)
      expect(await world.store.findMany(DASHBOARD_COLLECTIONS.ACTIVITY, 'userId', id)).toEqual([])
      const graceDid = await world.store.findMany(DASHBOARD_COLLECTIONS.ACTIVITY, 'userId', graceId)
      expect(graceDid.map((entry) => [entry.kind, entry.name, entry.outcome])).toContainEqual([
        'action',
        'members.invite',
        'done',
      ])
      expect(await world.store.get(DASHBOARD_COLLECTIONS.CHATS, shared, 'cht_ada')).toBeNull()
      expect(await keysIn(world.store, shared)).toEqual(['grace_program', 'server'])
      expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(401)
      expect(world.sent.some((mail) => mail.to === 'ada@example.com' && /was deleted/.test(mail.subject))).toBe(true)
      expect(await world.browser().signIn('ada@example.com')).not.toBe(id)
    })

    test('is refused while the person owns a workspace someone else works in, and nothing is removed', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      const id = await ada.signIn('ada@example.com')
      const workspace = await ada.open()
      const home = await world.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspace, workspace)
      if (!home) throw new Error('no workspace')
      await world.store.put(DASHBOARD_COLLECTIONS.WORKSPACES, { ...home, plan: { ...home.plan, id: 'free' } })
      const invited = await ada.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'grace@example.com', role: 'member' })
      if (invited.status !== 200) {
        await world.store.put(DASHBOARD_COLLECTIONS.WORKSPACES, { ...home, plan: { ...home.plan, id: 'max', name: 'Max' } })
        expect((await ada.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'grace@example.com', role: 'member' })).status).toBe(200)
      }
      await world.browser().signIn('grace@example.com')
      const refused = await ada.leave({ confirm: 'ada@example.com' })
      expect([refused.status, refused.body.error.code]).toEqual([409, 'account_shared'])
      expect(await world.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspace, workspace)).not.toBeNull()
      expect((await world.store.findMany(DASHBOARD_COLLECTIONS.MEMBERS, 'userId', id)).length).toBe(1)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(200)
    })

    test('is refused while the person owns a workspace on a paid plan', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const workspace = await ada.open()
      const home = await world.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspace, workspace)
      if (!home) throw new Error('no workspace')
      await world.store.put(DASHBOARD_COLLECTIONS.WORKSPACES, { ...home, plan: { ...home.plan, id: 'pro', name: 'Pro' } })
      const refused = await ada.leave({ confirm: 'ada@example.com' })
      expect([refused.status, refused.body.error.code]).toEqual([409, 'account_paid'])
      expect(await world.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspace, workspace)).not.toBeNull()
    })

    test('asks for a two-factor code while two-factor authentication is on', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const code = await world.twoFactorOn(ada)
      const bare = await ada.leave({ confirm: 'ada@example.com' })
      expect([bare.status, bare.body.error.code]).toEqual([403, 'two_factor_code'])
      const done = await ada.leave({
        confirm: 'ada@example.com',
        twoFactorCode: await code(),
      })
      expect(done.status).toBe(200)
    })

    test('the owner of a server of their own cannot delete their account', async () => {
      const world = worldOf(kind, { selfHosted: true })
      const ada = world.browser()
      const id = await ada.signIn('ada@example.com')
      const now = Date.now()
      const server = await serverRowOf(world.store, world.ports)
      await world.store.put(DASHBOARD_COLLECTIONS.SERVER, { ...server, createdAt: now, updatedAt: now, ownerUserId: id })
      const refused = await ada.leave({ confirm: 'ada@example.com' })
      expect([refused.status, refused.body.error.code]).toEqual([409, 'account_server'])
    })
  })
}
