import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { liveActorOf } from '#api/lib/dashboard/live-actor'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { joinedInvitations } from '#api/testing/invitations'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardActor,
  DashboardEnv,
  DashboardSystemMail,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const SECRET = 'a-secret-that-is-long-enough-for-tests-0123456789'
const HOUR = 3_600_000
const OWNER = 'owner@example.com'
const ADMIN = 'admin@example.com'
const PRIVATE = 'private@example.org'
const PERSON = { kind: 'session', workspaceId: 'ws_a' } as DashboardActor

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}

const halfSent = (text: string, meanwhile: () => Promise<unknown>): ReadableStream<Uint8Array> => {
  const bytes = new TextEncoder().encode(text)
  return new ReadableStream({
    start: async (controller) => {
      controller.enqueue(bytes.slice(0, 5))
      await Bun.sleep(1)
      await meanwhile()
      controller.enqueue(bytes.slice(5))
      controller.close()
    },
  })
}

const worldOf = async (kind: string) => {
  const env: DashboardEnv = { AUTH_SECRET: SECRET, APP_URL: APP, API_URL: API, DB: sqliteD1() }
  const store = STORES[kind]!()
  const clock = { ahead: 0 }
  const sent: DashboardSystemMail[] = []
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => Date.now() + clock.ahead,
    sign: (value) => signedWith(SECRET, value),
    apiUrl: API,
    appUrl: APP,
    mail: async (mail) => {
      sent.push(mail)
      return { accepted: true, detail: '' }
    },
  }
  const auth = createDashboardAuth(env, store, ports)
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => auth, platform: () => null })
  let browsers = 0

  const caller = (key?: string) => {
    browsers += 1
    const from = `203.0.113.${browsers}`
    const jar = new Map<string, string>()
    const call = async (method: string, path: string, body?: unknown, meanwhile?: () => Promise<unknown>) => {
      const text = body === undefined ? undefined : JSON.stringify(body)
      const later = async () => {
        await meanwhile?.()
        clock.ahead += HOUR
      }
      const answer = await app.fetch(
        new Request(`${API}${path}`, {
          method,
          headers: {
            'cf-connecting-ip': from,
            ...(key ? { authorization: `Bearer ${key}` } : { origin: APP }),
            ...(text === undefined ? {} : { 'content-type': 'application/json' }),
            ...(jar.size ? { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') } : {}),
          },
          body: text !== undefined && meanwhile ? halfSent(text, later) : text,
          duplex: 'half',
        } as RequestInit),
        env,
      )
      for (const cookie of answer.headers.getSetCookie()) {
        const [pair = ''] = cookie.split(';')
        const at = pair.indexOf('=')
        jar.set(pair.slice(0, at), pair.slice(at + 1))
      }
      return { status: answer.status, body: (await answer.json().catch(() => null)) as any }
    }
    const signIn = async (email: string) => {
      await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
      const otp = /\b(\d{6})\b/.exec(sent.at(-1)?.text ?? '')?.[1]
      expect((await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp })).status).toBe(200)
    }
    return { call, signIn }
  }

  const owner = caller()
  await owner.signIn(OWNER)
  const home = (await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id as string
  const row = await store.get('workspaces', home, home)
  await store.replace('workspaces', { ...row!, plan: { ...row!.plan, id: 'pro', name: 'Pro' } })
  await owner.call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: PRIVATE })

  const keyMade = async () => {
    const made = await owner.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Leaked', access: 'full' })
    expect(made.status).toBe(200)
    const remove = () => owner.call('DELETE', fillPath(API_PATHS.DASHBOARD_API_KEY, { id: made.body.id }))
    return { holder: caller(made.body.token), remove }
  }

  const adminIn = async (email: string = ADMIN) => {
    const invited = await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email, role: 'admin' })
    expect(invited.status).toBe(200)
    const admin = caller()
    await admin.signIn(email)
    expect(await joinedInvitations(admin.call)).toEqual([200])
    expect((await admin.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id).toBe(home)
    const path = fillPath(API_PATHS.DASHBOARD_MEMBER, { id: invited.body.id })
    return {
      admin,
      remove: () => owner.call('DELETE', path),
      demote: () => owner.call('PATCH', path, { role: 'viewer' }),
    }
  }

  const keyNames = async () =>
    (await store.list('api_keys', { workspaceId: home, limit: 100, offset: 0 })).rows.map(({ name }) => name)

  return { store, app, owner, home, keyMade, adminIn, keyNames, newCaller: () => caller() }
}

describe.each(Object.keys(STORES))('a request held open while its sender loses access, on the %s store', (kind) => {
  test('a deleted key adds no webhook, whichever way it asks', async () => {
    const { keyMade, owner } = await worldOf(kind)
    const hook = { url: 'https://feed.example.net/in', events: ['email.received'] }
    const ways: [string, unknown, number][] = [
      [API_PATHS.DASHBOARD_WEBHOOKS, hook, 401],
      [`${API_PATHS.DASHBOARD_TRPC}/webhooks.create`, { json: hook }, 401],
      [`${API_PATHS.DASHBOARD_RESEND}/webhooks`, { endpoint: hook.url, events: hook.events }, 403],
      [API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'webhooks_create', arguments: hook } }, 200],
    ]
    for (const [path, body, status] of ways) {
      const { holder, remove } = await keyMade()
      const answer = await holder.call('POST', path, body, remove)
      expect({ path, status: answer.status }).toEqual({ path, status })
      expect((await owner.call('GET', API_PATHS.DASHBOARD_WEBHOOKS)).body.data).toEqual([])
    }
  })

  test('a deleted key reads nothing more over MCP', async () => {
    const { keyMade } = await worldOf(kind)
    const ask = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'contacts_list', arguments: {} } }
    const kept = await keyMade()
    expect(JSON.stringify((await kept.holder.call('POST', API_PATHS.DASHBOARD_MCP, ask)).body)).toContain(PRIVATE)
    const gone = await keyMade()
    const answer = await gone.holder.call('POST', API_PATHS.DASHBOARD_MCP, ask, gone.remove)
    expect(JSON.stringify(answer.body)).not.toContain(PRIVATE)
  })

  test('an admin who is removed makes no key, by a form or on the consent page', async () => {
    const { adminIn, keyNames, home, app, store } = await worldOf(kind)
    const { admin, remove } = await adminIn()
    const made = await admin.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Backdoor', access: 'full' }, remove)
    expect(made.status).toBe(403)
    expect(await keyNames()).toEqual([])

    const other = await adminIn('other@example.com')
    const registered = await app.fetch(
      new Request(`${API}${API_PATHS.DASHBOARD_OAUTH_REGISTER}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ client_name: 'Program', redirect_uris: ['http://localhost:33418/callback'] }),
      }),
      { APP_URL: APP, API_URL: API },
    )
    const { client_id } = (await registered.json()) as { client_id: string }
    const asked = new URLSearchParams({
      response_type: 'code',
      client_id,
      redirect_uri: 'http://localhost:33418/callback',
      code_challenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
      code_challenge_method: 'S256',
    })
    const sentOn = await app.fetch(
      new Request(`${API}${API_PATHS.DASHBOARD_OAUTH_AUTHORIZE}?${asked}`, { redirect: 'manual' }),
      { APP_URL: APP, API_URL: API },
    )
    const request = new URL(sentOn.headers.get('location') ?? APP).searchParams.get('request')
    const decision = { request, workspaceId: home, access: 'full', allow: true }
    const answer = await other.admin.call('POST', API_PATHS.DASHBOARD_OAUTH_DECISION, decision, other.remove)
    expect(answer.status).toBe(403)
    expect((await store.list('oauth_grants', { workspaceId: home, limit: 10, offset: 0 })).total).toBe(0)
  })

  test('an admin made a viewer meanwhile may do what a viewer may', async () => {
    const { adminIn, keyNames } = await worldOf(kind)
    const { admin, demote } = await adminIn()
    const made = await admin.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Backdoor', access: 'full' }, demote)
    expect(made.status).toBe(403)
    expect(await keyNames()).toEqual([])
  })

  test('a slow request of somebody who keeps access goes through', async () => {
    const { adminIn, keyMade, keyNames } = await worldOf(kind)
    const { admin } = await adminIn()
    const slow = async () => undefined
    expect((await admin.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Slow line' }, slow)).status).toBe(200)
    expect(await keyNames()).toEqual(['Slow line'])
    const { holder } = await keyMade()
    expect((await holder.call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'slow@example.org' }, slow)).status).toBe(200)
  })
})

describe.each(Object.keys(STORES))('an admin an API key made, on the %s store', (kind) => {
  const CHANGE = `${API_PATHS.DASHBOARD_BILLING_CHANGE}?planId=max`
  const REFUSED = [403, 'forbidden']
  const ALLOWED = [409, 'billing_off']

  const worldWithKey = async () => {
    const world = await worldOf(kind)
    const { holder } = await world.keyMade()
    const joins = async (email: string, invitedBy: { call: typeof holder.call }, role: string) => {
      const invited = await invitedBy.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email, role })
      expect(invited.status).toBe(200)
      const person = caller(world)
      await person.signIn(email)
      expect(await joinedInvitations(person.call)).toEqual([200])
      return { ...person, path: fillPath(API_PATHS.DASHBOARD_MEMBER, { id: invited.body.id }) }
    }
    return { ...world, holder, joins }
  }
  const caller = (world: Awaited<ReturnType<typeof worldOf>>) => world.newCaller()
  const asksFor = async (person: { call: (method: string, path: string, body?: unknown) => Promise<any> }) => {
    const looked = await person.call('GET', CHANGE)
    const spent = await person.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, { planId: 'max' })
    expect(spent.body.error.code).toBe(looked.body.error.code)
    return [looked.status, looked.body.error.code]
  }

  test('manages the workspace and may not spend, until a person gives them the role', async () => {
    const { holder, joins, owner } = await worldWithKey()
    const made = await joins('thief@example.com', holder, 'admin')
    expect((await made.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.viewer.role).toBe('admin')
    expect(await asksFor(made)).toEqual(REFUSED)
    const { body } = await made.call('GET', CHANGE)
    expect(body.error.message).toContain('An API key gave you the admin role')
    expect((await made.call('PATCH', made.path, { role: 'admin' })).status).toBe(200)
    expect(await asksFor(made)).toEqual(REFUSED)
    const friend = await joins('friend@example.com', made, 'admin')
    expect(await asksFor(friend)).toEqual(REFUSED)
    expect((await holder.call('PATCH', made.path, { role: 'member' })).status).toBe(200)
    expect((await holder.call('PATCH', made.path, { role: 'admin' })).status).toBe(200)
    expect(await asksFor(made)).toEqual(REFUSED)
    expect((await owner.call('PATCH', made.path, { role: 'admin' })).status).toBe(200)
    expect(await asksFor(made)).toEqual(ALLOWED)
  })

  test('stays an admin like any other when a person chose them first', async () => {
    const { adminIn, holder, joins } = await worldWithKey()
    const { admin } = await adminIn()
    expect(await asksFor(admin)).toEqual(ALLOWED)
    const chosen = await joins('ada@example.com', admin, 'admin')
    expect((await holder.call('PATCH', chosen.path, { role: 'admin' })).status).toBe(200)
    expect(await asksFor(chosen)).toEqual(ALLOWED)
  })
})

describe('who is behind a request', () => {
  test('is asked again once five seconds have passed, and once for many calls at the same time', async () => {
    const clock = { now: 1_000 }
    let asked = 0
    const live = liveActorOf(() => clock.now, 1_000, PERSON, async () => {
      asked += 1
      return asked < 2 ? { ...PERSON, name: 'Renamed' } : null
    })
    expect(await live()).toBe(PERSON)
    clock.now += 4_999
    expect(await live()).toBe(PERSON)
    expect(asked).toBe(0)
    clock.now += 1
    const many = await Promise.all([live(), live(), live()])
    expect(many.map((actor) => actor?.name)).toEqual(['Renamed', 'Renamed', 'Renamed'])
    expect(asked).toBe(1)
    clock.now += 5_000
    expect(await live()).toBeNull()
    expect(asked).toBe(2)
  })
})
