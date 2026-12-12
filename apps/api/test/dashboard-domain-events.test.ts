import { beforeEach, describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { API_PATHS } from '#api/constants/api-paths'
import { RESEND_WEBHOOK_EVENTS } from '#api/constants/dashboard-imports'
import { DASHBOARD_PLATFORM_EVENTS, DASHBOARD_PLATFORM_LINK_ID } from '#api/constants/dashboard-platform'
import { fillPath } from '#api/constants/paths'
import { valuesOf } from '#api/constants/sets'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardSeed,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}
const CHANGES = [
  'domain.created',
  'domain.updated',
  'domain.deleted',
  'suppression.added',
  'suppression.removed',
]

const bare = (): DashboardSeed => {
  const seed = demoSeed(Date.now())
  return {
    workspace: seed.workspace,
    rows: { members: seed.rows.members, domains: seed.rows.domains },
  }
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(bare()),
  d1: () => d1DashboardStore(sqliteD1(), bare),
}

let makeStore = STORES.memory!

const world = () => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now)
  const posts: { url: string; body: any }[] = []
  const base: DashboardPorts = {
    ...dashboardPorts(),
    post: async (url, body) => {
      posts.push({ url, body: JSON.parse(body) })
      return { status: 200 }
    },
  }
  const platform = dashboardPlatform(ENV, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, ENV),
    apiUrl: ENV.API_URL ?? null,
    sign: (value) => signedWith(ENV.AUTH_SECRET ?? '', value),
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => platform,
  })
  const call = async (method: string, path: string, body?: unknown) => {
    const answered = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      ENV,
    )
    return { status: answered.status, body: (await answered.json()) as any }
  }
  const hook = async (events?: string[], format?: string, url = 'https://example.com/changes') =>
    (
      await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, {
        url,
        ...(events ? { events } : {}),
        ...(format ? { format } : {}),
      })
    ).body
  const told = (url = 'https://example.com/changes') =>
    posts.filter((post) => post.url === url).map((post) => post.body)
  const types = (url?: string) =>
    told(url).map((body) => (typeof body.type === 'string' ? body.type : ''))
  let sent = 0
  const platformEvent = async (type: string, data: Record<string, unknown>) => {
    sent += 1
    const text = JSON.stringify({ id: `pevt_${sent}`, type, createdAt: new Date().toISOString(), data })
    const path = fillPath(API_PATHS.DASHBOARD_PLATFORM_EVENTS, { workspaceId: WORKSPACE })
    const answered = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method: 'POST',
        headers: await api.signed(api.state.hooks[0]?.secret ?? '', text),
        body: text,
      }),
      ENV,
    )
    return answered.status
  }
  const domain = (id: string) => fillPath(API_PATHS.DASHBOARD_DOMAIN, { id })
  const suppressed = async (email: string) => {
    const listed = await call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}?q=${encodeURIComponent(email)}`)
    return listed.body.data.find((entry: any) => entry.email === email)
  }
  return { store, api, posts, call, hook, told, types, platformEvent, domain, suppressed }
}

describe.each(Object.keys(STORES))('webhook events for domains and suppressions on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('tells a domain added, changed and removed, with the domain as domains.get answers it', async () => {
    const { api, call, hook, told, types, domain } = world()
    await hook(CHANGES)
    const made = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'updates.example.com' })
    expect(made.status).toBe(200)
    expect(types()).toEqual(['domain.created'])
    expect(told()[0].data).toEqual((await call('GET', domain(made.body.id))).body)

    await call('PATCH', domain(made.body.id), { clickTracking: !made.body.clickTracking })
    expect(types()).toEqual(['domain.created', 'domain.updated'])
    expect(told()[1].data).toEqual((await call('GET', domain(made.body.id))).body)
    await call('PATCH', domain(made.body.id), { clickTracking: !made.body.clickTracking })
    expect(types()).toHaveLength(2)

    await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.body.id }))
    expect(types()).toHaveLength(2)
    api.state.domains.find((held) => held.domain === 'updates.example.com')!.canSend = true
    await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.body.id }))
    expect(types()).toEqual(['domain.created', 'domain.updated', 'domain.updated'])
    expect(told()[2].data.status).toBe('verified')

    const last = (await call('GET', domain(made.body.id))).body
    expect((await call('DELETE', domain(made.body.id))).status).toBe(200)
    expect(types()).toEqual(['domain.created', 'domain.updated', 'domain.updated', 'domain.deleted'])
    expect(told()[3].data).toEqual(last)
  })

  test('tells a domain the platform rechecked only when something changed', async () => {
    const { api, call, hook, types, platformEvent, domain } = world()
    const made = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'updates.example.com' })
    await hook(CHANGES)
    const held = api.state.domains.find((each) => each.domain === 'updates.example.com')!
    expect(await platformEvent(DASHBOARD_PLATFORM_EVENTS.DOMAIN_VERIFIED, { domainId: held.id })).toBe(200)
    expect(types()).toEqual([])
    held.canSend = true
    expect(await platformEvent(DASHBOARD_PLATFORM_EVENTS.DOMAIN_VERIFIED, { domainId: held.id })).toBe(200)
    expect(types()).toEqual(['domain.updated'])
    expect((await call('GET', domain(made.body.id))).body.status).toBe('verified')
  })

  test("writes domain events in Resend's shape for an endpoint in its format", async () => {
    const { call, hook, told } = world()
    await hook(['domain.created'], 'resend')
    const made = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'updates.example.com' })
    const [body] = told()
    expect(body.type).toBe('domain.created')
    expect(Object.keys(body.data).sort()).toEqual(
      ['capabilities', 'created_at', 'id', 'name', 'records', 'region', 'status'].sort(),
    )
    expect(body.data).toMatchObject({
      id: made.body.id,
      name: 'updates.example.com',
      status: made.body.status,
      created_at: made.body.createdAt,
      region: made.body.region,
      capabilities: { sending: 'enabled', receiving: 'enabled' },
    })
    expect(body.data.records).toHaveLength(made.body.records.length)
    for (const record of body.data.records) {
      expect(['SPF', 'DKIM']).toContain(record.record)
      expect(Object.keys(record)).toEqual(expect.arrayContaining(['name', 'type', 'ttl', 'status', 'value']))
    }
  })

  test('tells an address the platform put on the suppression list, and one the API took off', async () => {
    const { api, call, hook, told, types, platformEvent, suppressed } = world()
    await hook(CHANGES)
    expect((await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'grace@example.com' })).status).toBe(200)
    expect(types()).toEqual([])
    const added = { email: 'grace@example.com', reason: 'manual', detail: null, addedAt: new Date().toISOString() }
    expect(await platformEvent(DASHBOARD_PLATFORM_EVENTS.SUPPRESSION_ADDED, added)).toBe(200)
    expect(types()).toEqual(['suppression.added'])
    const entry = await suppressed('grace@example.com')
    expect(told()[0].data).toEqual(entry)

    expect(
      await platformEvent(DASHBOARD_PLATFORM_EVENTS.SUPPRESSION_ADDED, { ...added, email: 'nobody@example.com' }),
    ).toBe(200)
    expect(types()).toEqual(['suppression.added'])

    const owner = api.state.suppressions[0]!.workspace
    api.state.suppressions.unshift({
      object: 'suppression',
      id: 'sup_angry',
      workspace: owner,
      email: 'angry@example.com',
      reason: 'complaint',
      detail: 'Marked as spam.',
      removable: false,
      createdAt: new Date().toISOString(),
    })
    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: 'sup_angry' }))).status).toBe(422)
    expect(types()).toEqual(['suppression.added'])

    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: entry.id }))).status).toBe(200)
    expect(types()).toEqual(['suppression.added', 'suppression.removed'])
    expect(told()[1].data).toEqual(entry)
    expect(await suppressed('grace@example.com')).toBeUndefined()
  })

  test("writes suppression events in Resend's shape for an endpoint in its format", async () => {
    const { call, hook, told, platformEvent, suppressed } = world()
    await hook(['suppression.added', 'suppression.removed'], 'resend')
    await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'grace@example.com' })
    await platformEvent(DASHBOARD_PLATFORM_EVENTS.SUPPRESSION_ADDED, { email: 'grace@example.com', reason: 'manual' })
    const entry = await suppressed('grace@example.com')
    await call('DELETE', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: entry.id }))
    const shape = { id: entry.id, email: 'grace@example.com', origin: 'manual', source_id: null, created_at: entry.createdAt }
    expect(told().map((body) => [body.type, body.data])).toEqual([
      ['suppression.added', shape],
      ['suppression.removed', shape],
    ])
  })

  test('asks the platform for suppression events, and updates an older hook once', async () => {
    const { api, store, call } = world()
    await call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)
    const wanted = valuesOf(DASHBOARD_PLATFORM_EVENTS)
    expect(wanted).toContain('suppression.added')
    expect(api.state.hooks).toHaveLength(1)
    expect(api.state.hooks[0]!.eventTypes).toEqual(wanted)
    const link = await store.get('platform_links', WORKSPACE, DASHBOARD_PLATFORM_LINK_ID)
    expect(link?.hookEvents).toEqual(wanted)

    await store.put('platform_links', { ...link!, hookEvents: null })
    api.state.hooks[0]!.eventTypes = ['email.sent']
    api.state.refuseHooks = { status: 503, code: 'unavailable', message: 'Try again.' }
    expect((await call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)).status).toBe(200)
    expect(api.state.hooks[0]!.eventTypes).toEqual(['email.sent'])
    expect((await store.get('platform_links', WORKSPACE, DASHBOARD_PLATFORM_LINK_ID))?.hookEvents).toBeNull()

    api.state.refuseHooks = null
    expect((await call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)).status).toBe(200)
    expect(api.state.hooks[0]!.eventTypes).toEqual(wanted)
    expect((await store.get('platform_links', WORKSPACE, DASHBOARD_PLATFORM_LINK_ID))?.hookEvents).toEqual(wanted)
    const patches = () => api.state.calls.filter((made) => made.method === 'PATCH' && made.path.includes('/webhooks/')).length
    const before = patches()
    await call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)
    expect(patches()).toBe(before)
  })

  test('sends a sample with the data of a domain or a suppression event', async () => {
    const { call, hook, told } = world()
    const domainHook = await hook(['domain.updated'], undefined, 'https://example.com/domains')
    await call('POST', fillPath(API_PATHS.DASHBOARD_WEBHOOK_TEST, { id: domainHook.id }))
    expect(told('https://example.com/domains')[0]).toMatchObject({
      type: 'domain.updated',
      data: { object: 'domain', name: 'mail.example.com', test: true },
    })
    const listHook = await hook(['suppression.removed'], undefined, 'https://example.com/list')
    await call('POST', fillPath(API_PATHS.DASHBOARD_WEBHOOK_TEST, { id: listHook.id }))
    expect(told('https://example.com/list')[0]).toMatchObject({
      type: 'suppression.removed',
      data: { object: 'suppression', email: 'ada@example.com', reason: 'bounce', test: true },
    })
  })
})

describe('the names of domain and suppression events', () => {
  test('are the ones Resend uses, so an imported endpoint keeps them', () => {
    for (const name of CHANGES) expect(RESEND_WEBHOOK_EVENTS[name]).toBe(name as never)
  })
})

describe('the migration that remembers what a platform hook asked for', () => {
  test('gives every link it finds an empty list, once', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    const link = { id: 'link', workspaceId: 'ws_a', webhookId: 'wh_1', webhookSecret: 'sealed', state: 'ready' }
    insert.run('platform_links', 'ws_a', 'link', 1, 1, '', JSON.stringify(link))
    insert.run(
      'platform_links',
      'ws_b',
      'link',
      1,
      1,
      '',
      JSON.stringify({ ...link, workspaceId: 'ws_b', hookEvents: ['email.sent'] }),
    )
    const migration = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0042_platform_hook_events.sql'),
      'utf8',
    )
    db.raw.exec(migration)
    db.raw.exec(migration)
    expect((await store.get('platform_links', 'ws_a', 'link'))?.hookEvents).toBeNull()
    expect((await store.get('platform_links', 'ws_b', 'link'))?.hookEvents).toEqual(['email.sent'])
  })
})
