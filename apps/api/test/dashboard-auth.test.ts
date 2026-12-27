import { afterEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import { APP_DOMAIN } from '#api/constants/app-config'
import {
  DASHBOARD_SESSION_TOKEN_SUFFIX,
  DASHBOARD_SIGNED_IN_COOKIE,
  DASHBOARD_SIGNED_IN_VALUE,
} from '#api/constants/dashboard-auth'
import { fillPath } from '#api/constants/paths'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { codeAdmitted } from '#api/lib/dashboard/auth-throttle'
import { memoryFiles } from '#api/lib/dashboard/files'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { joinedInvitations } from '#api/testing/invitations'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardBotCheckPort,
  DashboardEnv,
  DashboardPorts,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const BASE: DashboardEnv = {
  AUTH_SECRET: 'a-secret-that-is-long-enough-for-tests-0123456789',
  APP_URL: APP,
  API_URL: API,
}

type WorldOptions = { env?: DashboardEnv; mail?: boolean; host?: string; botCheck?: DashboardBotCheckPort; files?: boolean }

const PICTURE = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')
const KEPT_PICTURE = /^http:\/\/localhost:2222\/v1\/files\/img_[0-9a-f]{24}\.png$/

const worldOf = (kind: string, options: WorldOptions = {}) => {
  const db = kind === 'd1' ? sqliteD1() : undefined
  const env: DashboardEnv = { ...BASE, ...options.env, ...(db ? { DB: db } : {}) }
  const store = db ? d1DashboardStore(db) : memoryDashboardStore()
  const sent: DashboardSystemMail[] = []
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    mail:
      options.mail === false
        ? null
        : async (mail) => {
            sent.push(mail)
            return { accepted: true, detail: '' }
          },
    botCheck: options.botCheck ?? null,
    ...(options.files ? { files: memoryFiles(), apiUrl: API } : {}),
  }
  const auth = createDashboardAuth(env, store, ports)
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => auth, platform: () => null })
  const host = options.host ?? API

  let browsers = 0

  const browser = (address?: string) => {
    browsers += 1
    const from = address ?? `203.0.113.${browsers}`
    const jar = new Map<string, string>()
    const call = async (
      method: string,
      path: string,
      body?: unknown,
      headers: Record<string, string> = {},
    ) => {
      const answer = await app.fetch(
        new Request(`${host}${path}`, {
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
      return { status: answer.status, body: parsed, cookies, headers: answer.headers }
    }
    const codeFor = (email: string): string => {
      const mail = [...sent].reverse().find((entry) => entry.to === email.toLowerCase())
      return /\b(\d{6})\b/.exec(mail?.text ?? '')?.[1] ?? ''
    }
    const signIn = async (email: string) => {
      const asked = await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
      expect(asked.status).toBe(200)
      const done = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, {
        email,
        otp: codeFor(email),
      })
      expect(done.status).toBe(200)
      return done
    }
    return { call, codeFor, signIn, jar }
  }
  return { browser, sent, store, env }
}

const onPlan = async (store: { get: Function; put: Function }, workspaceId: string, id: string, name: string) => {
  const row = await store.get('workspaces', workspaceId, workspaceId)
  await store.put('workspaces', { ...row, plan: { ...row.plan, id, name } })
}

const onPro = (store: { get: Function; put: Function }, workspaceId: string) =>
  onPlan(store, workspaceId, 'pro', 'Pro')

describe.each(['memory', 'd1'])('signing in on the %s store', (kind) => {
  test('nobody gets in without a session, a key or the demo', async () => {
    const { browser } = worldOf(kind)
    const visitor = browser()
    for (const path of [API_PATHS.DASHBOARD_WORKSPACE, API_PATHS.DASHBOARD_ACCOUNT, API_PATHS.DASHBOARD_DOMAINS]) {
      const answer = await visitor.call('GET', path)
      expect(answer.status).toBe(401)
      expect(answer.headers.get('www-authenticate')).toStartWith('Bearer resource_metadata="')
      expect(answer.headers.get('www-authenticate')).toEndWith(`${API_PATHS.OAUTH_RESOURCE_METADATA}"`)
    }
  })

  test('an email code signs a person in, makes their workspace, and it starts empty', async () => {
    const { browser, sent } = worldOf(kind)
    const ada = browser()
    const done = await ada.signIn('ada@example.com')
    expect(sent).toHaveLength(1)
    expect(sent[0]?.subject).toContain('sign-in code')
    const session = done.cookies.find((cookie) => cookie.includes('session_token'))
    expect(session).toMatch(/HttpOnly/i)
    expect(session).toMatch(/SameSite=Lax/i)
    expect(session).toMatch(/Path=\//i)
    const workspace = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(workspace.status).toBe(200)
    expect(workspace.body.name).toBe("ada's workspace")
    expect(workspace.body.plan.name).toBe('Free')
    expect(workspace.body.viewer).toEqual({
      name: 'ada',
      email: 'ada@example.com',
      image: null,
      kind: 'session',
      role: 'owner',
    })
    expect(workspace.body.billingEmail).toBe('ada@example.com')
    const limit = (id: string) => workspace.body.limits.find((entry: any) => entry.id === id)
    expect(limit('members').used).toBe(1)
    expect(limit('domains').used).toBe(0)
    expect(limit('transactional').used).toBe(0)
    for (const path of [
      API_PATHS.DASHBOARD_DOMAINS,
      API_PATHS.DASHBOARD_EMAILS,
      API_PATHS.DASHBOARD_API_KEYS,
      API_PATHS.DASHBOARD_BROADCASTS,
      API_PATHS.DASHBOARD_LOGS,
    ]) {
      expect((await ada.call('GET', path)).body.total).toBe(0)
    }
    const account = await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
    expect(account.body.user.email).toBe('ada@example.com')
    expect(account.body.workspaces).toEqual([
      { id: workspace.body.id, name: "ada's workspace", image: null, plan: 'free', role: 'owner', current: true },
    ])
    const team = await ada.call('GET', API_PATHS.DASHBOARD_MEMBERS)
    expect(team.body.data.map((member: any) => [member.email, member.role, member.status])).toEqual([
      ['ada@example.com', 'owner', 'active'],
    ])
  })

  test('signing in again lands in the same workspace, whatever the capitals', async () => {
    const { browser } = worldOf(kind)
    const first = browser()
    await first.signIn('ada@example.com')
    const before = await first.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const second = browser()
    await second.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email: 'Ada@Example.com', type: 'sign-in' })
    const done = await second.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, {
      email: 'Ada@Example.com',
      otp: second.codeFor('ada@example.com'),
    })
    expect(done.status).toBe(200)
    const after = await second.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(after.body.id).toBe(before.body.id)
    const account = await second.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
    expect(account.body.workspaces).toHaveLength(1)
  })

  test('a wrong code is refused, a code works once, and too many guesses burn it', async () => {
    const { browser } = worldOf(kind)
    const ada = browser()
    await ada.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email: 'ada@example.com', type: 'sign-in' })
    const right = ada.codeFor('ada@example.com')
    const wrong = right === '000000' ? '111111' : '000000'
    const miss = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email: 'ada@example.com', otp: wrong })
    expect(miss.status).toBe(400)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
    const hit = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email: 'ada@example.com', otp: right })
    expect(hit.status).toBe(200)
    const replay = await browser().call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, {
      email: 'ada@example.com',
      otp: right,
    })
    expect(replay.status).toBe(400)

    const eve = browser()
    await eve.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email: 'grace@example.com', type: 'sign-in' })
    const code = eve.codeFor('grace@example.com')
    const guess = code === '000000' ? '111111' : '000000'
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await eve.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email: 'grace@example.com', otp: guess })
    }
    const late = await eve.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email: 'grace@example.com', otp: code })
    expect(late.status).not.toBe(200)
    expect((await eve.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
  })

  test('asking for code after code for one address stops being answered', async () => {
    const { browser, sent } = worldOf(kind)
    const statuses: number[] = []
    for (let asked = 0; asked < 7; asked += 1) {
      const answer = await browser().call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, {
        email: 'victim@example.com',
        type: 'sign-in',
      })
      statuses.push(answer.status)
    }
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429, 429])
    expect(sent).toHaveLength(5)
  })

  test('codes are capped for each email address and for each network, and the cap lifts with time', async () => {
    const { store } = worldOf(kind)
    let clock = Date.UTC(2026, 10, 26, 12)
    const ports: DashboardPorts = { ...dashboardPorts(), now: () => clock }
    const from = (address: string) =>
      new Request(API, { headers: { 'cf-connecting-ip': address } })
    const ask = (email: string, address: string) => codeAdmitted(store, ports, email, from(address))

    const forOne: boolean[] = []
    for (let asked = 0; asked < 7; asked += 1) {
      forOne.push(await ask('victim@example.com', `203.0.113.${asked}`))
    }
    expect(forOne).toEqual([true, true, true, true, true, false, false])
    expect(await ask('other@example.com', '203.0.113.99')).toBe(true)

    const fromOne: boolean[] = []
    for (let asked = 0; asked < 22; asked += 1) {
      fromOne.push(await ask(`person-${asked}@example.com`, '198.51.100.7'))
    }
    expect(fromOne.filter(Boolean)).toHaveLength(20)
    expect(fromOne.slice(20)).toEqual([false, false])
    expect(await ask('late@example.com', '198.51.100.8')).toBe(true)

    const sameNetwork: boolean[] = []
    for (let asked = 0; asked < 22; asked += 1) {
      sameNetwork.push(await ask(`six-${asked}@example.com`, `2001:db8:aa:bb::${asked.toString(16)}`))
    }
    expect(sameNetwork.filter(Boolean)).toHaveLength(20)
    expect(await ask('six-late@example.com', '2001:db8:aa:cc::1')).toBe(true)

    clock += 16 * 60 * 1000
    expect(await ask('victim@example.com', '203.0.113.1')).toBe(true)
    expect(await ask('person-99@example.com', '198.51.100.7')).toBe(true)
  })

  test('signing out ends the session', async () => {
    const { browser } = worldOf(kind)
    const ada = browser()
    await ada.signIn('ada@example.com')
    const kept = new Map(ada.jar)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
    const out = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_OUT, {})
    expect(out.status).toBe(200)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
    const thief = browser()
    for (const [name, value] of kept) thief.jar.set(name, value)
    expect((await thief.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
  })

  test('a signed-in browser can only change things from the dashboard itself', async () => {
    const { browser } = worldOf(kind)
    const ada = browser()
    await ada.signIn('ada@example.com')
    const body = { name: 'mail.example.com' }
    const elsewhere = await ada.call('POST', API_PATHS.DASHBOARD_DOMAINS, body, { origin: 'https://evil.example' })
    expect(elsewhere.status).toBe(403)
    expect(elsewhere.body.error.code).toBe('origin_refused')
    const none = await ada.call('POST', API_PATHS.DASHBOARD_DOMAINS, body, { origin: '' })
    expect(none.status).toBe(403)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_DOMAINS, undefined, { origin: '' })).body.total).toBe(0)
    const here = await ada.call('POST', API_PATHS.DASHBOARD_DOMAINS, body)
    expect(here.status).toBe(200)
    const forged = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, {
      cookie: [...ada.jar].map(([name, value]) => `${name}=${value}x`).join('; '),
    })
    expect(forged.status).toBe(401)
  })

  test('two people never see each other', async () => {
    const { browser } = worldOf(kind)
    const ada = browser()
    const grace = browser()
    await ada.signIn('ada@example.com')
    await grace.signIn('grace@example.com')
    const domain = await ada.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'mail.example.com' })
    const key = await ada.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Server', access: 'full' })
    expect((await grace.call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.total).toBe(0)
    expect((await grace.call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: domain.body.id }))).status).toBe(404)
    expect((await grace.call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: domain.body.id }))).status).toBe(404)
    const mine = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const theirs = await grace.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, {
      'x-workspace': mine.body.id,
    })
    expect(theirs.body.id).not.toBe(mine.body.id)
    expect(theirs.body.viewer.email).toBe('grace@example.com')
    const same = await grace.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'mail.example.com' })
    expect(same.status).toBe(200)
    const viaKey = await browser().call('GET', API_PATHS.DASHBOARD_DOMAINS, undefined, {
      authorization: `Bearer ${key.body.token}`,
      origin: '',
    })
    expect(viaKey.body.data.map((entry: any) => entry.id)).toEqual([domain.body.id])
  })

  test('a read may name its workspace in its address, a write only in its header, and the answer says whose it is', async () => {
    const { browser, store } = worldOf(kind)
    const ada = browser()
    const grace = browser()
    await ada.signIn('ada@example.com')
    await grace.signIn('grace@example.com')
    const adas = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id
    const graces = (await grace.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id
    await onPro(store, adas)
    await ada.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'grace@example.com', role: 'admin' })
    expect(await joinedInvitations(grace.call)).toEqual([200])

    const input = encodeURIComponent(JSON.stringify({ 0: { json: {} } }))
    const read = (workspace: string, headers: Record<string, string> = {}) =>
      grace.call('GET', `${API_PATHS.DASHBOARD_TRPC}/workspace.get?batch=1&input=${input}&x-workspace=${workspace}`, undefined, headers)
    for (const id of [adas, graces]) {
      const answer = await read(id)
      expect(answer.body[0].result.data.json.id).toBe(id)
      expect(answer.headers.get('x-workspace')).toBe(id)
      expect(answer.headers.get('access-control-expose-headers')).toContain('x-workspace')
    }
    expect((await read(adas, { 'x-workspace': graces })).headers.get('x-workspace')).toBe(graces)
    const stranger = await read('ws_of_somebody_else')
    expect([adas, graces]).toContain(stranger.headers.get('x-workspace')!)
    expect(stranger.body[0].result.data.json.id).toBe(stranger.headers.get('x-workspace'))

    const unnamed = (await grace.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id
    const other = unnamed === adas ? graces : adas
    const written = await grace.call('POST', `${API_PATHS.DASHBOARD_DOMAINS}?x-workspace=${other}`, { name: 'mail.example.com' })
    expect(written.headers.get('x-workspace')).toBe(unnamed)
    const nobody = await browser().call('GET', `${API_PATHS.DASHBOARD_WORKSPACE}?x-workspace=${adas}`)
    expect(nobody.status).toBe(401)
    expect(nobody.headers.get('x-workspace')).toBeNull()
  })

  test('only the signed-in owner closes a workspace, by its name, and nothing else goes with it', async () => {
    const { browser, store } = worldOf(kind)
    const ada = browser()
    const grace = browser()
    await ada.signIn('ada@example.com')
    await grace.signIn('grace@example.com')
    const home = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    await ada.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'mail.example.com' })
    await grace.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'mail.example.org' })
    const key = await ada.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Server', access: 'full' })
    const withKey = { authorization: `Bearer ${key.body.token}`, origin: '' }
    await onPro(store, home.body.id)
    await ada.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'linus@example.org', role: 'admin' })
    const linus = browser()
    await linus.signIn('linus@example.org')
    expect(await joinedInvitations(linus.call)).toEqual([200])
    const there = { 'x-workspace': home.body.id }
    expect((await linus.call('GET', API_PATHS.DASHBOARD_DOMAINS, undefined, there)).body.total).toBe(1)
    const close = (name: string) => `${API_PATHS.DASHBOARD_WORKSPACE}?confirm=${encodeURIComponent(name)}`
    const named = close(home.body.name)

    expect((await linus.call('DELETE', named, undefined, there)).status).toBe(403)
    expect((await browser().call('DELETE', named, undefined, withKey)).status).toBe(403)
    const unnamed = await ada.call('DELETE', close('something else'))
    expect(unnamed.status).toBe(409)
    expect(unnamed.body.error.code).toBe('workspace_name')
    expect((await ada.call('DELETE', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(422)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.total).toBe(1)

    await onPlan(store, home.body.id, 'free', 'Free')
    const closed = await ada.call('DELETE', named)
    expect(closed.status).toBe(200)
    expect(closed.body).toEqual({ object: 'workspace', id: home.body.id, deleted: true })
    expect((await browser().call('GET', API_PATHS.DASHBOARD_DOMAINS, undefined, withKey)).status).toBe(401)

    const fresh = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(fresh.status).toBe(200)
    expect(fresh.body.viewer.role).toBe('owner')
    expect((await ada.call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.total).toBe(0)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_API_KEYS)).body.total).toBe(0)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.total).toBe(1)

    const elsewhere = await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, there)
    expect(elsewhere.body.viewer.email).toBe('linus@example.org')
    expect(elsewhere.body.viewer.role).toBe('owner')
    expect((await linus.call('GET', API_PATHS.DASHBOARD_DOMAINS, undefined, there)).body.total).toBe(0)
    expect((await grace.call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.total).toBe(1)
  })

  test('a workspace on a paid plan is not closed until the plan is cancelled', async () => {
    const { browser, store } = worldOf(kind)
    const ada = browser()
    await ada.signIn('ada@example.com')
    const home = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const row = await store.get('workspaces', home.body.id, home.body.id)
    await store.put('workspaces', { ...row!, plan: { ...row!.plan, id: 'pro', name: 'Pro' } })
    const refused = await ada.call(
      'DELETE',
      `${API_PATHS.DASHBOARD_WORKSPACE}?confirm=${encodeURIComponent(home.body.name)}`,
    )
    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('workspace_paid')
    expect((await store.get('workspaces', home.body.id, home.body.id))?.plan.id).toBe('pro')
  })

  test('an invited person joins with the role they were given, and loses it when removed', async () => {
    const { browser, store } = worldOf(kind)
    const ada = browser()
    await ada.signIn('ada@example.com')
    const home = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    await onPro(store, home.body.id)
    await ada.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'mail.example.com' })
    const invited = await ada.call('POST', API_PATHS.DASHBOARD_MEMBERS, {
      email: 'Linus@Example.org',
      role: 'viewer',
    })
    expect(invited.body.status).toBe('invited')

    const linus = browser()
    await linus.signIn('linus@example.org')
    const own = await linus.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
    expect(own.body.workspaces.map((entry: any) => entry.name)).toEqual(["linus's workspace"])
    expect(await joinedInvitations(linus.call)).toEqual([200])
    const account = await linus.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
    expect(account.body.workspaces).toHaveLength(2)
    expect(account.body.workspaces.find((entry: any) => entry.id === home.body.id)).toMatchObject({
      name: "ada's workspace",
      image: null,
      plan: 'pro',
      role: 'viewer',
    })
    const inside = { 'x-workspace': home.body.id }
    const seen = await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)
    expect(seen.body.viewer.role).toBe('viewer')
    expect((await linus.call('GET', API_PATHS.DASHBOARD_DOMAINS, undefined, inside)).body.total).toBe(1)
    const refused = await linus.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'two.example.com' }, inside)
    expect(refused.status).toBe(403)
    expect((await linus.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Mine' }, inside)).status).toBe(403)

    const team = await ada.call('GET', API_PATHS.DASHBOARD_MEMBERS)
    const row = team.body.data.find((member: any) => member.email === 'linus@example.org')
    expect(row.status).toBe('active')
    const promoted = await ada.call('PATCH', fillPath(API_PATHS.DASHBOARD_MEMBER, { id: row.id }), {
      role: 'admin',
    })
    expect(promoted.body.role).toBe('admin')
    expect((await linus.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'two.example.com' }, inside)).status).toBe(200)

    const removed = await ada.call('DELETE', fillPath(API_PATHS.DASHBOARD_MEMBER, { id: row.id }))
    expect(removed.status).toBe(200)
    const after = await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)
    expect(after.status).toBe(200)
    expect(after.body.id).not.toBe(home.body.id)
    expect(after.body.name).toBe("linus's workspace")
    expect((await linus.call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.total).toBe(0)
  })

  test('a person with a workspace of their own can join another and switch between them', async () => {
    const { browser, store } = worldOf(kind)
    const ada = browser()
    const grace = browser()
    await ada.signIn('ada@example.com')
    await grace.signIn('grace@example.com')
    const adas = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const graces = await grace.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    await onPro(store, adas.body.id)
    await ada.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'grace@example.com', role: 'member' })
    const before = await grace.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, {
      'x-workspace': adas.body.id,
    })
    expect(before.body.id).toBe(graces.body.id)
    expect(await joinedInvitations(grace.call)).toEqual([200])
    const account = await grace.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
    expect(account.body.workspaces.map((entry: any) => [entry.name, entry.role]).sort()).toEqual([
      ["ada's workspace", 'member'],
      ["grace's workspace", 'owner'],
    ])
    const switched = await grace.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, {
      'x-workspace': adas.body.id,
    })
    expect(switched.body.id).toBe(adas.body.id)
    expect(switched.body.viewer.role).toBe('member')
    const back = await grace.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(back.body.id).toBe(graces.body.id)
  })
})

const SOCIAL: DashboardEnv = {
  GOOGLE_CLIENT_ID: 'google-client',
  GOOGLE_CLIENT_SECRET: 'google-secret',
  GITHUB_CLIENT_ID: 'github-client',
  GITHUB_CLIENT_SECRET: 'github-secret',
}

const realFetch = globalThis.fetch

const jwtOf = (claims: Record<string, unknown>): string => {
  const part = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')
  return `${part({ alg: 'none', typ: 'JWT' })}.${part(claims)}.x`
}

type Provider = { github?: { email: string; verified: boolean; name?: string; avatar?: string }; google?: Record<string, unknown> }

const standIn = (provider: Provider) => {
  const asked: string[] = []
  globalThis.fetch = (async (input: any, init?: any) => {
    const url = typeof input === 'string' ? input : (input.url ?? String(input))
    asked.push(`${init?.method ?? 'GET'} ${url.split('?')[0]}`)
    const json = (body: unknown) =>
      new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } })
    if (url.startsWith('https://github.com/login/oauth/access_token')) {
      return json({ access_token: 'gh-token', token_type: 'bearer', scope: 'read:user,user:email' })
    }
    if (url.startsWith('https://api.github.com/user/emails')) {
      return json([
        { email: 'noise@example.com', primary: false, verified: true },
        { email: provider.github?.email, primary: true, verified: provider.github?.verified },
      ])
    }
    if (url.startsWith('https://api.github.com/user')) {
      return json({ id: 4242, login: 'octo', name: provider.github?.name ?? 'Octo Cat', email: null, avatar_url: provider.github?.avatar ?? 'https://example.com/a.png' })
    }
    if (url === 'https://example.com/gone.png') return new Response('gone', { status: 404 })
    if (url.startsWith('https://example.com/') && url.endsWith('.png')) {
      return new Response(PICTURE, { headers: { 'content-type': 'image/png' } })
    }
    if (url.startsWith('https://oauth2.googleapis.com/token')) {
      return json({ access_token: 'g-token', token_type: 'Bearer', expires_in: 3600, id_token: jwtOf(provider.google ?? {}) })
    }
    return new Response('not stubbed', { status: 599 })
  }) as typeof fetch
  return asked
}

describe.each(['memory', 'd1'])('signing in with Google or GitHub on the %s store', (kind) => {
  afterEach(() => {
    globalThis.fetch = realFetch
  })

  const start = async (visitor: ReturnType<ReturnType<typeof worldOf>['browser']>, provider: string) => {
    const begun = await visitor.call('POST', API_PATHS.DASHBOARD_AUTH_SOCIAL, {
      provider,
      callbackURL: `${APP}/dashboard`,
      errorCallbackURL: `${APP}${APP_PATHS.DASHBOARD_SIGN_IN}`,
    })
    return { begun, url: begun.body?.url ? new URL(begun.body.url) : null }
  }

  const finish = (visitor: ReturnType<ReturnType<typeof worldOf>['browser']>, provider: string, state: string) =>
    visitor.call(
      'GET',
      `${fillPath(API_PATHS.DASHBOARD_AUTH_CALLBACK, { provider })}?code=the-code&state=${encodeURIComponent(state)}`,
    )

  test('says which ways in are switched on', async () => {
    const off = worldOf(kind).browser()
    expect((await off.call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)).body).toEqual({
      email: true,
      password: false,
      google: false,
      github: false,
      devCodes: false,
      botCheck: null,
      terms: true,
      invitedOnly: false,
    })
    const on = worldOf(kind, { env: SOCIAL }).browser()
    expect((await on.call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)).body).toEqual({
      email: true,
      password: false,
      google: true,
      github: true,
      devCodes: false,
      botCheck: null,
      terms: true,
      invitedOnly: false,
    })
    const { begun } = await start(off, 'github')
    expect(begun.status).toBeGreaterThanOrEqual(400)
  })

  test('GitHub signs a person in with their verified primary address, and their picture is a copy of our own', async () => {
    const asked = standIn({ github: { email: 'Octo@Example.com', verified: true, name: 'Octo Cat' } })
    const { browser } = worldOf(kind, { env: SOCIAL, files: true })
    const octo = browser()
    const { begun, url } = await start(octo, 'github')
    expect(begun.status).toBe(200)
    expect(url?.origin).toBe('https://github.com')
    expect(url?.searchParams.get('client_id')).toBe('github-client')
    expect(url?.searchParams.get('redirect_uri')).toBe(`${API}/v1/auth/callback/github`)
    const state = url?.searchParams.get('state') ?? ''
    expect(state.length).toBeGreaterThan(20)
    const done = await finish(octo, 'github', state)
    expect(done.status).toBe(302)
    expect(done.headers.get('location')).toBe(`${APP}/dashboard`)
    expect(asked).toContain('POST https://github.com/login/oauth/access_token')
    const workspace = await octo.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(workspace.status).toBe(200)
    expect(workspace.body.viewer.email).toBe('octo@example.com')
    expect(workspace.body.viewer.name).toBe('Octo Cat')
    expect(workspace.body.viewer.image).toMatch(KEPT_PICTURE)
    expect(asked.filter((line) => line === 'GET https://example.com/a.png')).toHaveLength(1)
    const served = await octo.call('GET', new URL(workspace.body.viewer.image).pathname)
    expect(served.status).toBe(200)
    expect(served.headers.get('content-type')).toBe('image/png')
    expect((await octo.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.user.image).toBe(workspace.body.viewer.image)
    expect(asked.filter((line) => line === 'GET https://example.com/a.png')).toHaveLength(1)
    expect(workspace.body.name).toBe("Octo Cat's workspace")
  })

  test('a sign-in picture is never linked where it came from: one that cannot be fetched, or with no storage to keep it, is left out', async () => {
    standIn({ github: { email: 'octo@example.com', verified: true, avatar: 'https://example.com/gone.png' } })
    const kept = worldOf(kind, { env: SOCIAL, files: true })
    const octo = kept.browser()
    const begun = await start(octo, 'github')
    await finish(octo, 'github', begun.url?.searchParams.get('state') ?? '')
    expect((await octo.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.viewer.image).toBeNull()

    const asked = standIn({ github: { email: 'octo@example.com', verified: true } })
    const bare = worldOf(kind, { env: SOCIAL })
    const again = bare.browser()
    const second = await start(again, 'github')
    await finish(again, 'github', second.url?.searchParams.get('state') ?? '')
    const workspace = await again.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(workspace.status).toBe(200)
    expect(workspace.body.viewer.image).toBeNull()
    expect(asked.some((line) => line.includes('example.com/a.png'))).toBe(false)
  })

  test('GitHub is refused when the address was never verified, and when the state is not ours', async () => {
    standIn({ github: { email: 'ada@example.com', verified: false } })
    const { browser } = worldOf(kind, { env: SOCIAL })
    const stranger = browser()
    const { url } = await start(stranger, 'github')
    const done = await finish(stranger, 'github', url?.searchParams.get('state') ?? '')
    expect(done.status).toBe(302)
    expect(done.headers.get('location')).toContain(`${APP}${APP_PATHS.DASHBOARD_SIGN_IN}`)
    expect(done.headers.get('location')).toContain('error')
    expect((await stranger.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)

    standIn({ github: { email: 'ada@example.com', verified: true } })
    const forger = browser()
    await start(forger, 'github')
    const forged = await finish(forger, 'github', 'not-the-state-we-issued')
    expect(forged.status).toBe(302)
    expect(forged.headers.get('location')).toContain('error')
    expect((await forger.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)

    const attacker = browser()
    const begun = await start(attacker, 'github')
    expect(begun.begun.cookies.join(' ')).toMatch(/oauth_state=[0-9a-f]{64}; Max-Age=600; Path=\/v1\/auth; HttpOnly; SameSite=Lax/)
    const victim = browser()
    const pushed = await finish(victim, 'github', begun.url?.searchParams.get('state') ?? '')
    expect(pushed.status).toBe(302)
    expect(pushed.headers.get('location')).toBe(`${APP}${APP_PATHS.DASHBOARD_SIGN_IN}?error=state_mismatch`)
    expect((await victim.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
    const own = await finish(attacker, 'github', begun.url?.searchParams.get('state') ?? '')
    expect(own.headers.get('location')).toBe(`${APP}/dashboard`)
    const spent = await finish(attacker, 'github', begun.url?.searchParams.get('state') ?? '')
    expect(spent.headers.get('location')).toContain('error')
  })

  test('a sign-in by code takes the address and the code and nothing else: no name and no picture from the request', async () => {
    const asked = standIn({})
    const { browser } = worldOf(kind, { files: true })
    const eve = browser()
    await eve.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email: 'eve@example.com', type: 'sign-in' })
    const done = await eve.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, {
      email: 'Eve@Example.com',
      otp: eve.codeFor('eve@example.com'),
      name: 'Ada Lovelace',
      image: 'https://example.com/a.png',
    })
    expect(done.status).toBe(200)
    expect(asked).toEqual([])
    const workspace = await eve.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(workspace.body.viewer).toMatchObject({ name: 'eve', email: 'eve@example.com', image: null })
  })

  test('an unverified GitHub address cannot take over an account that exists', async () => {
    const { browser } = worldOf(kind, { env: SOCIAL })
    const ada = browser()
    await ada.signIn('ada@example.com')
    await ada.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'mail.example.com' })
    standIn({ github: { email: 'ada@example.com', verified: false } })
    const attacker = browser()
    const { url } = await start(attacker, 'github')
    const done = await finish(attacker, 'github', url?.searchParams.get('state') ?? '')
    expect(done.headers.get('location')).toContain('error')
    expect((await attacker.call('GET', API_PATHS.DASHBOARD_DOMAINS)).status).toBe(401)
  })

  test('the same verified address is one person, whichever way they come in', async () => {
    const { browser } = worldOf(kind, { env: SOCIAL })
    const byCode = browser()
    await byCode.signIn('ada@example.com')
    const home = await byCode.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    await byCode.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'mail.example.com' })

    standIn({ github: { email: 'ada@example.com', verified: true } })
    const byGithub = browser()
    const first = await start(byGithub, 'github')
    await finish(byGithub, 'github', first.url?.searchParams.get('state') ?? '')
    expect((await byGithub.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id).toBe(home.body.id)
    expect((await byGithub.call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.total).toBe(1)

    standIn({ google: { sub: 'g-1', email: 'ada@example.com', email_verified: true, name: 'Ada L', picture: 'https://example.com/g.png' } })
    const byGoogle = browser()
    const second = await start(byGoogle, 'google')
    expect(second.url?.origin).toBe('https://accounts.google.com')
    expect(second.url?.searchParams.get('redirect_uri')).toBe(`${API}/v1/auth/callback/google`)
    expect(second.url?.searchParams.get('prompt')).toBe('select_account')
    const done = await finish(byGoogle, 'google', second.url?.searchParams.get('state') ?? '')
    expect(done.headers.get('location')).toBe(`${APP}/dashboard`)
    const account = await byGoogle.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
    expect(account.body.workspaces.map((entry: any) => entry.id)).toEqual([home.body.id])
  })

  test('Google signs a new person in, and an unverified Google address is refused', async () => {
    standIn({ google: { sub: 'g-2', email: 'grace@example.com', email_verified: true, name: 'Grace Hopper' } })
    const { browser } = worldOf(kind, { env: SOCIAL })
    const grace = browser()
    const begun = await start(grace, 'google')
    const done = await finish(grace, 'google', begun.url?.searchParams.get('state') ?? '')
    expect(done.headers.get('location')).toBe(`${APP}/dashboard`)
    const workspace = await grace.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(workspace.body.viewer).toEqual(
      expect.objectContaining({ email: 'grace@example.com', name: 'Grace Hopper', role: 'owner' }),
    )

    standIn({ google: { sub: 'g-3', email: 'mallory@example.com', email_verified: false, name: 'Mallory' } })
    const mallory = browser()
    const again = await start(mallory, 'google')
    const refused = await finish(mallory, 'google', again.url?.searchParams.get('state') ?? '')
    expect(refused.headers.get('location')).toContain('error')
    expect((await mallory.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
  })

  test('a link back after signing in can only point at the dashboard', async () => {
    const { browser } = worldOf(kind, { env: SOCIAL })
    const begun = await browser().call('POST', API_PATHS.DASHBOARD_AUTH_SOCIAL, {
      provider: 'github',
      callbackURL: 'https://evil.example/steal',
    })
    expect(begun.status).toBe(403)
  })
})

describe('a picture held from before sign-in pictures were copied', () => {
  afterEach(() => {
    globalThis.fetch = realFetch
  })

  const heldAs = async (address: string) => {
    const asked = standIn({})
    const world = worldOf('d1', { files: true })
    const ada = world.browser()
    await ada.signIn('ada@example.com')
    const db = world.env.DB!
    await db.prepare('UPDATE auth_users SET image = ? WHERE email = ?').bind(address, 'ada@example.com').run()
    const stored = async () =>
      (await db.prepare('SELECT image FROM auth_users WHERE email = ?').bind('ada@example.com').first<{ image: string | null }>())?.image ?? null
    return { asked, ada, stored }
  }

  test('is copied on the next request, and the copy is what is kept and shown from then on', async () => {
    const { asked, ada, stored } = await heldAs('https://example.com/old.png')
    const first = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(first.body.viewer.image).toMatch(KEPT_PICTURE)
    expect(await stored()).toBe(first.body.viewer.image)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.user.image).toBe(first.body.viewer.image)
    expect(asked.filter((line) => line === 'GET https://example.com/old.png')).toHaveLength(1)
  })

  test('is dropped when it cannot be fetched any more, and never shown', async () => {
    const { ada, stored } = await heldAs('https://example.com/gone.png')
    expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.viewer.image).toBeNull()
    expect(await stored()).toBeNull()
  })

  test('a file of ours under another address of ours is shown at this one, and nothing is fetched', async () => {
    const path = fillPath(API_PATHS.DASHBOARD_FILE, { key: `img_${'a'.repeat(24)}.webp` })
    const { asked, ada, stored } = await heldAs(`https://api.old.example${path}`)
    expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.viewer.image).toBe(`${API}${path}`)
    expect(await stored()).toBe(`https://api.old.example${path}`)
    expect(asked).toEqual([])
  })
})

describe.each(['memory', 'd1'])('the edges of signing in on the %s store', (kind) => {
  test('with no mail service, a code shows only on a local address with the switch on', async () => {
    const local = worldOf(kind, { mail: false, env: { AUTH_DEV_CODES: 'on' } })
    const dev = local.browser()
    expect((await dev.call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)).body).toEqual({
      email: true,
      password: false,
      google: false,
      github: false,
      devCodes: true,
      botCheck: null,
      terms: true,
      invitedOnly: false,
    })
    const none = await dev.call('GET', `${API_PATHS.DASHBOARD_SIGN_IN_DEV_CODE}?email=ada@example.com`)
    expect(none.status).toBe(404)
    const asked = await dev.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, {
      email: 'Ada@Example.com',
      type: 'sign-in',
    })
    expect(asked.status).toBe(200)
    const shown = await dev.call('GET', `${API_PATHS.DASHBOARD_SIGN_IN_DEV_CODE}?email=ada@example.com`)
    expect(shown.body.code).toMatch(/^\d{6}$/)
    const done = await dev.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, {
      email: 'ada@example.com',
      otp: shown.body.code,
    })
    expect(done.status).toBe(200)
    expect((await dev.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)

    const hosted = worldOf(kind, {
      mail: false,
      env: { AUTH_DEV_CODES: 'on' },
      host: 'https://api.example.com',
    })
    const live = hosted.browser()
    expect((await live.call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)).body).toEqual({
      email: false,
      password: false,
      google: false,
      github: false,
      devCodes: false,
      botCheck: null,
      terms: true,
      invitedOnly: false,
    })
    const refused = await live.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, {
      email: 'ada@example.com',
      type: 'sign-in',
    })
    expect(refused.status).toBe(503)
    expect(refused.body.code).toBe('mail_off')
    const hidden = await live.call('GET', `${API_PATHS.DASHBOARD_SIGN_IN_DEV_CODE}?email=ada@example.com`)
    expect(hidden.status).toBe(404)

    const off = worldOf(kind, { mail: false }).browser()
    expect((await off.call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)).body.devCodes).toBe(false)
    expect(
      (await off.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email: 'ada@example.com', type: 'sign-in' }))
        .status,
    ).toBe(503)
  })

  test('without a secret, signing in is off and nothing else changes', async () => {
    const { browser } = worldOf(kind, { env: { AUTH_SECRET: 'too-short' } })
    const visitor = browser()
    expect((await visitor.call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)).body).toEqual({
      email: false,
      password: false,
      google: false,
      github: false,
      devCodes: false,
      botCheck: null,
      terms: false,
      invitedOnly: false,
    })
    const asked = await visitor.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, {
      email: 'ada@example.com',
      type: 'sign-in',
    })
    expect(asked.status).toBe(409)
    expect(asked.body.error.code).toBe('sign_in_off')
    expect((await visitor.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
    expect((await visitor.call('GET', API_PATHS.DASHBOARD_HEALTH)).status).toBe(200)
  })

  test('only the dashboard may call with cookies from a browser', async () => {
    const { browser } = worldOf(kind)
    const visitor = browser()
    const preflight = (origin: string) =>
      visitor.call('OPTIONS', API_PATHS.DASHBOARD_DOMAINS, undefined, {
        origin,
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'content-type,x-workspace',
      })
    const ours = await preflight(APP)
    expect(ours.headers.get('access-control-allow-origin')).toBe(APP)
    expect(ours.headers.get('access-control-allow-credentials')).toBe('true')
    expect(ours.headers.get('access-control-allow-headers')).toContain('x-workspace')
    expect(ours.headers.get('access-control-allow-headers')).toContain('idempotency-key')
    for (const origin of ['https://evil.example', 'http://localhost:9999', `https://${APP_DOMAIN}`]) {
      const theirs = await preflight(origin)
      expect(theirs.headers.get('access-control-allow-origin')).toBeNull()
    }
    const read = await visitor.call('GET', API_PATHS.DASHBOARD_HEALTH, undefined, { origin: 'https://evil.example' })
    expect(read.headers.get('access-control-allow-origin')).toBeNull()
  })

  test('the site may call with cookies too once it has an address of its own, and nobody else', async () => {
    const SITE = 'http://localhost:5555'
    const { browser } = worldOf(kind, { env: { SITE_URL: SITE } })
    const visitor = browser()
    const preflight = (origin: string) =>
      visitor.call('OPTIONS', API_PATHS.DASHBOARD_DOMAINS, undefined, {
        origin,
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'content-type,x-workspace',
      })
    for (const origin of [APP, SITE]) {
      const ours = await preflight(origin)
      expect(ours.headers.get('access-control-allow-origin')).toBe(origin)
      expect(ours.headers.get('access-control-allow-credentials')).toBe('true')
    }
    expect((await preflight('https://evil.example')).headers.get('access-control-allow-origin')).toBeNull()

    const ada = browser()
    await ada.signIn('ada@example.com')
    const fromSite = await ada.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'site.example.com' }, { origin: SITE })
    expect(fromSite.status).toBe(200)
    const elsewhere = await ada.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'evil.example.com' }, { origin: 'https://evil.example' })
    expect(elsewhere.body.error.code).toBe('origin_refused')

    const alone = worldOf(kind).browser()
    await alone.signIn('ada@example.com')
    const refused = await alone.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'site.example.com' }, { origin: SITE })
    expect(refused.body.error.code).toBe('origin_refused')
  })

  test('a code that could not be sent is an error, not a silent success', async () => {
    const db = kind === 'd1' ? sqliteD1() : undefined
    const env: DashboardEnv = { ...BASE, ...(db ? { DB: db } : {}) }
    const store = db ? d1DashboardStore(db) : memoryDashboardStore()
    const ports: DashboardPorts = {
      ...dashboardPorts(),
      mail: async () => ({ accepted: false, detail: 'the provider said no' }),
    }
    const auth = createDashboardAuth(env, store, ports)
    const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => auth, platform: () => null })
    const answer = await app.fetch(
      new Request(`${API}${API_PATHS.DASHBOARD_AUTH_SEND_CODE}`, {
        method: 'POST',
        headers: { origin: APP, 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'ada@example.com', type: 'sign-in' }),
      }),
      env,
    )
    expect(answer.status).toBe(502)
  })

  test('a code whose mail is refused or throws is refused as mail_failed, and only that request', async () => {
    for (const failure of ['refused', 'thrown']) {
      const db = kind === 'd1' ? sqliteD1() : undefined
      const env: DashboardEnv = { ...BASE, ...(db ? { DB: db } : {}) }
      const store = db ? d1DashboardStore(db) : memoryDashboardStore()
      let down = true
      const ports: DashboardPorts = {
        ...dashboardPorts(),
        mail: async () => {
          if (down && failure === 'thrown') throw new Error('the provider is down')
          return { accepted: !down, detail: down ? 'the provider said no' : '' }
        },
      }
      const auth = createDashboardAuth(env, store, ports)
      const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => auth, platform: () => null })
      const ask = () =>
        app.fetch(
          new Request(`${API}${API_PATHS.DASHBOARD_AUTH_SEND_CODE}`, {
            method: 'POST',
            headers: { origin: APP, 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'ada@example.com', type: 'sign-in' }),
          }),
          env,
        )
      const failed = await ask()
      expect({ failure, status: failed.status, body: await failed.json() }).toEqual({
        failure,
        status: 502,
        body: { code: 'mail_failed', message: expect.any(String) },
      })
      down = false
      expect({ failure, status: (await ask()).status }).toEqual({ failure, status: 200 })
    }
  })

  test('the right code sent five times at once signs one browser in', async () => {
    const { browser } = worldOf(kind)
    const ada = browser()
    await ada.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email: 'ada@example.com', type: 'sign-in' })
    const right = ada.codeFor('ada@example.com')
    const answers = await Promise.all(
      Array.from({ length: 5 }, () =>
        browser().call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email: 'ada@example.com', otp: right }),
      ),
    )
    expect(answers.map((answer) => answer.status).sort()).toEqual([200, 400, 400, 400, 400])
    for (const answer of answers.filter((entry) => entry.status !== 200)) {
      expect(answer.cookies.filter((cookie) => cookie.includes('session_token'))).toEqual([])
    }
  })

  test('one network address gets ten code entries a minute from the sign-in library, and another address is not held up by it', async () => {
    const { browser } = worldOf(kind)
    const one = '198.51.100.60'
    const statuses: number[] = []
    for (let entered = 0; entered < 12; entered += 1) {
      const answer = await browser(one).call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, {
        email: `someone-${entered}@example.com`,
        otp: '000000',
      })
      statuses.push(answer.status)
    }
    expect(statuses).toEqual([400, 400, 400, 400, 400, 400, 400, 400, 400, 400, 429, 429])
    const elsewhere = await browser('198.51.100.61').call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, {
      email: 'someone@example.com',
      otp: '000000',
    })
    expect(elsewhere.status).toBe(400)
  })

  test('tells the site that this browser is signed in, without giving it the session', async () => {
    const marker = `${DASHBOARD_SIGNED_IN_COOKIE}=`
    const markerOf = (cookies: string[]) => cookies.find((cookie) => cookie.startsWith(marker)) ?? ''
    const { browser } = worldOf(kind, { env: { COOKIE_DOMAIN: 'example.com' } })
    const person = browser()
    const done = await person.signIn('ada@example.com')
    const session =
      done.cookies.find((cookie) => cookie.includes(`${DASHBOARD_SESSION_TOKEN_SUFFIX}=`)) ?? ''
    const hint = markerOf(done.cookies)
    expect(session).toMatch(/httponly/i)
    expect(session).not.toMatch(/domain=/i)
    expect(hint.startsWith(`${marker}${DASHBOARD_SIGNED_IN_VALUE};`)).toBe(true)
    expect(hint).not.toMatch(/httponly/i)
    expect(hint).toContain('Domain=example.com')
    expect(/max-age=(\d+)/i.exec(hint)?.[1]).toBe(/max-age=(\d+)/i.exec(session)?.[1])

    const out = await person.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_OUT, {})
    expect(out.status).toBe(200)
    const cleared = markerOf(out.cookies)
    expect(cleared.startsWith(`${marker};`)).toBe(true)
    expect(cleared).toMatch(/max-age=0/i)
    expect(cleared).toContain('Domain=example.com')

    const here = await worldOf(kind).browser().signIn('grace@example.com')
    expect(markerOf(here.cookies).startsWith(`${marker}${DASHBOARD_SIGNED_IN_VALUE};`)).toBe(true)
    expect(markerOf(here.cookies)).not.toMatch(/domain=/i)

    const dotted = worldOf(kind, { env: { COOKIE_DOMAIN: '.example.com' } }).browser()
    expect(markerOf((await dotted.signIn('lin@example.com')).cookies)).toContain(
      'Domain=.example.com',
    )

    const numbered = worldOf(kind, { env: { COOKIE_DOMAIN: '203.0.113.5' } }).browser()
    expect(markerOf((await numbered.signIn('kay@example.com')).cookies)).not.toMatch(/domain=/i)
  })

  test('with the bot check on, a code is sent only to a request that passed it', async () => {
    const asked: { token: string; address: string | null }[] = []
    const { browser, sent } = worldOf(kind, {
      botCheck: {
        siteKey: 'site-key',
        passes: async (token, address) => {
          asked.push({ token, address })
          if (token === 'cloudflare-is-down') return 'unavailable'
          return token === 'a-real-token' ? 'passed' : 'refused'
        },
      },
    })
    const visitor = browser('203.0.113.77')
    expect((await visitor.call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)).body.botCheck).toBe(
      'site-key',
    )

    const bare = await visitor.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, {
      email: 'ada@example.com',
      type: 'sign-in',
    })
    expect(bare.status).toBe(403)
    expect(bare.body.code).toBe('bot_check_failed')
    expect(asked.at(-1)).toEqual({ token: '', address: '203.0.113.77' })

    const forged = await visitor.call(
      'POST',
      API_PATHS.DASHBOARD_AUTH_SEND_CODE,
      { email: 'ada@example.com', type: 'sign-in' },
      { 'x-bot-check': 'made-up' },
    )
    expect(forged.status).toBe(403)
    expect(sent).toHaveLength(0)

    const passed = await visitor.call(
      'POST',
      API_PATHS.DASHBOARD_AUTH_SEND_CODE,
      { email: 'ada@example.com', type: 'sign-in' },
      { 'x-bot-check': 'a-real-token' },
    )
    expect(passed.status).toBe(200)
    expect(sent).toHaveLength(1)

    const outage = await visitor.call(
      'POST',
      API_PATHS.DASHBOARD_AUTH_SEND_CODE,
      { email: 'grace@example.com', type: 'sign-in' },
      { 'x-bot-check': 'cloudflare-is-down' },
    )
    expect(outage.status).toBe(200)
    expect(sent).toHaveLength(2)

    const typed = await visitor.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, {
      email: 'ada@example.com',
      otp: visitor.codeFor('ada@example.com'),
    })
    expect(typed.status).toBe(200)
    expect(asked).toHaveLength(4)
  })

  test('the browser may send the bot check header from the web app', async () => {
    const { browser } = worldOf(kind)
    const preflight = await browser().call('OPTIONS', API_PATHS.DASHBOARD_AUTH_SEND_CODE, undefined, {
      'access-control-request-method': 'POST',
      'access-control-request-headers': 'content-type,x-bot-check',
    })
    expect(preflight.headers.get('access-control-allow-headers') ?? '').toContain('x-bot-check')
  })

  test('a request from another site is refused by the sign-in routes too', async () => {
    const { browser } = worldOf(kind)
    const answer = await browser().call(
      'POST',
      API_PATHS.DASHBOARD_AUTH_SEND_CODE,
      { email: 'ada@example.com', type: 'sign-in' },
      { origin: 'https://evil.example' },
    )
    expect(answer.status).toBe(403)
    expect(answer.body.code).toBe('origin_refused')
    const script = await browser().call(
      'POST',
      API_PATHS.DASHBOARD_AUTH_SEND_CODE,
      { email: 'ada@example.com', type: 'sign-in' },
      { origin: '' },
    )
    expect(script.status).toBe(200)
  })
})
