import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { FAKE_RESEND_FULL_KEY } from '#api/constants/fake-resend'
import { advanceImports } from '#api/lib/dashboard/import-run'
import { dashboardPorts, platformPortsOf, vaultOf } from '#api/lib/dashboard/ports'
import { fakeResend } from '#api/testing/fake-resend'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { fakeDnsAllow } from '#api/testing/fake-platform-dns'
import { DASHBOARD_KEY_PREFIX } from '#api/constants/dashboard'
import { APP_PATHS } from '#api/constants/app-paths'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { FakePlatformDnsConnection, FakePlatformZoneRecord } from '#api/types/interfaces/fake-platform'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const APP = 'https://app.opensend.test'
const KEY = `${DASHBOARD_KEY_PREFIX}claimtest0123456789abcd`
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

let makeStore = STORES.memory!

const world = (env: DashboardEnv = ENV) => {
  const store = makeStore()
  const api = fakePlatform(OWNER, () => 1_765_000_000_000)
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => 1_765_000_000_000,
    read: fakeResend().read,
    sleep: async () => {},
    vault: vaultOf(ENV.AUTH_SECRET ?? ''),
  }
  const platform = dashboardPlatform(env, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, env, store),
    apiUrl: 'https://api.opensend.test',
    appUrl: APP,
    sign: (value) => signedWith(ENV.AUTH_SECRET ?? '', value),
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => platform,
  })
  const call = async (method: string, path: string, body?: unknown, key?: string) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: {
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...(key ? { authorization: `Bearer ${key}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const made = (route: string) =>
    api.state.calls.filter((made) => `${made.method} ${made.path.split('?')[0]}` === route)
  const synced = () =>
    api.state.calls.filter((made) => made.method === 'POST' && made.path.endsWith('/dns/sync'))
  const zoned = () =>
    api.state.calls.filter((made) => made.method === 'PUT' && made.path.endsWith('/dns'))
  const record = (row: Partial<FakePlatformZoneRecord> & Pick<FakePlatformZoneRecord, 'name' | 'type' | 'content'>): FakePlatformZoneRecord => ({
    id: `dnsr_${row.name}_${row.type}`,
    priority: null,
    locked: false,
    ours: null,
    previous: null,
    ...row,
  })
  const connect = (zones: Record<string, FakePlatformZoneRecord[]>, change: Partial<FakePlatformDnsConnection> = {}) => {
    const workspace = Object.values(api.state.profiles)[0] ?? ''
    const connection: FakePlatformDnsConnection = {
      id: `dnsl_${api.state.dnsConnections.length + 1}`,
      workspace,
      provider: 'cloudflare',
      subject: 'ada@example.com',
      account: { id: 'acct_1', name: 'Example Inc' },
      status: 'active',
      zones: Object.entries(zones).map(([name, records], index) => ({
        id: `zone_${api.state.dnsConnections.length + 1}_${index}`,
        name,
        active: true,
        records,
      })),
      createdAt: new Date(1_765_000_000_000).toISOString(),
      ...change,
    }
    api.state.dnsConnections.push(connection)
    return connection
  }
  const domain = async (name: string) => {
    const added = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name })
    expect(added.status).toBe(200)
    return added.body.id as string
  }
  const publish = (id: string, body: Record<string, unknown> = {}) =>
    call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_PUBLISH, { id }), body)
  const dns = (id: string) => call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN_DNS, { id }))
  const imported = async (resources: string[]) => {
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, {
      apiKey: FAKE_RESEND_FULL_KEY,
      resources,
    })
    expect(started.status).toBe(200)
    for (let tick = 0; tick < 20; tick += 1) {
      await advanceImports(store, ports)
      const row = await store.get('imports', 'ws_demo', started.body.id)
      if (row && row.status !== 'queued' && row.status !== 'running') break
    }
    return (await call('GET', fillPath(API_PATHS.DASHBOARD_IMPORT, { id: started.body.id }))).body
  }
  const returnsHere = () => {
    ports.dns = ports.dns && { ...ports.dns, returnsHere: true }
  }
  const returnsNowhere = () => {
    ports.dns = ports.dns && { ...ports.dns, returnsHere: false }
  }
  const keyed = async () => {
    await store.put('api_keys', {
      id: 'key_claim',
      workspaceId: 'ws_demo',
      createdAt: 1_765_000_000_000,
      updatedAt: 1_765_000_000_000,
      name: 'A program',
      access: 'full',
      mode: 'live',
      hash: await ports.hash(KEY),
      preview: 'claim',
      lastUsedAt: null,
      domainId: null,
      domain: null,
      expiresAt: null,
    })
    return KEY
  }
  return {
    store,
    api,
    call,
    made,
    synced,
    zoned,
    record,
    connect,
    domain,
    publish,
    dns,
    imported,
    returnsHere,
    returnsNowhere,
    keyed,
  }
}

describe.each(Object.keys(STORES))('DNS connections on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('refuses to start a connection while the platform cannot finish one started here, and asks it nothing', async () => {
    const { call, made, api, returnsNowhere } = world()
    returnsNowhere()
    const listed = await call('GET', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)
    expect(listed.body).toEqual({ object: 'list', data: [], connected: true, connectable: false })
    const refused = await call('POST', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)
    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('dns_connect_unavailable')
    expect(refused.body.error.message).toContain('Add the records at your DNS provider yourself.')
    expect(made('POST /dns-connections')).toHaveLength(0)
    expect(api.state.dnsStarts).toBe(0)
  })

  test('answers the start address of the platform once it can finish a connection, and lists and removes connections', async () => {
    const { call, connect, domain, publish, made, api, returnsHere } = world()
    returnsHere()
    const empty = await call('GET', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)
    expect(empty.status).toBe(200)
    expect(empty.body).toEqual({ object: 'list', data: [], connected: true, connectable: true })

    const started = await call('POST', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)
    expect(started.status).toBe(200)
    expect(started.body.object).toBe('dns_connection_start')
    expect(started.body.url.startsWith('https://dash.cloudflare.com/oauth2/auth?')).toBe(true)
    expect(api.state.dnsStarts).toBe(1)
    expect(made('POST /dns-connections')[0]!.key).not.toBe(OWNER)
    expect(made('POST /dns-connections')[0]!.body.returnUrl).toBe(`${APP}${APP_PATHS.DASHBOARD_DNS_RETURN}`)
    expect(api.state.dnsReturnOrigins).toEqual([APP])
    expect(made('PUT /dns-connections/return-origins')[0]!.key).toBe(OWNER)

    const id = await domain('hello.example.com')
    const connection = connect({ 'example.com': [] })
    await publish(id)
    const listed = await call('GET', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)
    expect(listed.body.connected).toBe(true)
    expect(listed.body.data).toEqual([
      {
        object: 'dns_connection',
        id: connection.id,
        provider: 'cloudflare',
        account: 'ada@example.com',
        accounts: ['Example Inc'],
        status: 'active',
        domains: ['hello.example.com'],
        records: 3,
        error: null,
        createdAt: '2025-12-06T05:46:40.000Z',
      },
    ])

    const path = fillPath(API_PATHS.DASHBOARD_DOMAIN_CONNECTION, { id: connection.id })
    const removed = await call('DELETE', path)
    expect(removed.status).toBe(200)
    expect(removed.body).toEqual({
      object: 'dns_connection',
      id: connection.id,
      deleted: true,
      removed: 3,
      restored: 0,
      left: [],
    })
    expect(connection.zones[0]!.records).toEqual([])
    expect(api.state.dnsConnections).toHaveLength(0)
    expect((await call('GET', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)).body.data).toEqual([])
    const again = await call('DELETE', path)
    expect(again.status).toBe(404)
  })

  test('keeps the return addresses other servers put on the list, and adds its own once', async () => {
    const { call, api, made } = world()
    api.state.dnsReturnOrigins = ['https://other.example.com']
    expect((await call('POST', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)).status).toBe(200)
    expect((await call('POST', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)).status).toBe(200)
    expect(api.state.dnsReturnOrigins).toEqual(['https://other.example.com', APP])
    expect(made('PUT /dns-connections/return-origins')).toHaveLength(1)
  })

  test('finishes a connection the person allowed for the workspace they are in, once, and never for a key', async () => {
    const { call, api, keyed } = world()
    expect((await call('POST', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)).status).toBe(200)
    const back = new URL(fakeDnsAllow(api.state, 'dnsc_first'))
    expect(back.origin + back.pathname).toBe(`${APP}${APP_PATHS.DASHBOARD_DNS_RETURN}`)
    const code = back.searchParams.get('dnsClaim') ?? ''

    const key = await keyed()
    const byKey = await call('POST', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS_CLAIM, { code }, key)
    expect(byKey.status).toBe(403)
    expect(api.state.dnsClaims).toHaveLength(1)

    const claimed = await call('POST', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS_CLAIM, { code })
    expect(claimed.status).toBe(200)
    expect(claimed.body).toMatchObject({ object: 'dns_connection', provider: 'cloudflare', status: 'active' })
    expect((await call('GET', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)).body.data).toHaveLength(1)

    const again = await call('POST', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS_CLAIM, { code })
    expect(again.status).toBe(409)
    expect(again.body.error.code).toBe('dns_refused')
  })

  test('publishes the records when nothing is in the way, and checks the domain again', async () => {
    const { connect, domain, publish, dns, record } = world()
    const id = await domain('hello.example.com')
    const before = await dns(id)
    expect(before.body).toMatchObject({ connected: true, zone: 'none', zoneName: null, candidates: [] })

    connect({
      'example.com': [record({ name: 'hello.example.com', type: 'TXT', content: 'v=spf1 include:_spf.google.com ~all' })],
    })
    const reading = await dns(id)
    expect(reading.body).toMatchObject({
      object: 'domain_dns',
      domainId: id,
      connected: true,
      zone: 'resolved',
      zoneName: 'example.com',
      account: 'Example Inc',
      state: 'unmanaged',
      publishedAt: null,
    })
    expect(reading.body.candidates).toEqual([
      { connectionId: reading.body.connectionId, account: 'Example Inc', zoneName: 'example.com' },
    ])

    const published = await publish(id)
    expect(published.status).toBe(200)
    expect(published.body).toMatchObject({
      object: 'domain_publish',
      domainId: id,
      outcome: 'published',
      zoneName: 'example.com',
      kept: 0,
      conflicts: [],
      failures: [],
      left: [],
    })
    expect(published.body.written).toEqual([
      { name: 'send.hello.example.com', type: 'MX', purpose: 'bounces', merged: false },
      { name: 'hello.example.com', type: 'TXT', purpose: 'spf', merged: true },
      { name: 'hello.example.com', type: 'MX', purpose: 'receiving', merged: false },
    ])
    expect(published.body.domain.status).toBe('verified')
    expect(published.body.domain.events.map((event: any) => event.title)).toEqual([
      'Domain added',
      'Records published',
      'Every record verified',
    ])
    expect(published.body.domain.events[1].detail).toBe(
      '3 records written through the DNS connection that holds example.com.',
    )

    const after = await dns(id)
    expect(after.body).toMatchObject({ state: 'ready', publishedAt: '2025-12-06T05:46:40.000Z' })
    const twice = await publish(id)
    expect(twice.body).toMatchObject({ outcome: 'published', written: [], kept: 3 })
  })

  test('never replaces a record in the way without the choice, and replaces it with it', async () => {
    const { connect, domain, publish, call, record, synced } = world()
    const id = await domain('hello.example.com')
    const foreign = record({ name: 'send.hello.example.com', type: 'MX', content: 'mx.other.test', priority: 5 })
    const connection = connect({ 'example.com': [foreign] })

    const asked = await publish(id)
    expect(asked.status).toBe(200)
    expect(asked.body).toMatchObject({ outcome: 'needs_choice', written: [], kept: 0 })
    expect(asked.body.conflicts).toEqual([
      {
        name: 'send.hello.example.com',
        type: 'MX',
        purpose: 'bounces',
        kind: 'different_value',
        value: 'feedback.platform.test',
        found: ['5 mx.other.test'],
        detail:
          'send.hello.example.com holds 5 mx.other.test. Publishing replaces it with this record, and removing the DNS connection puts it back. Mail sent to send.hello.example.com then goes to the sending platform instead.',
        replaceable: true,
      },
    ])
    expect(asked.body.domain.status).toBe('pending')
    expect(foreign.content).toBe('mx.other.test')
    expect(synced()).toHaveLength(0)
    expect(connection.zones[0]!.records).toHaveLength(1)

    const replaced = await publish(id, { replace: true })
    expect(replaced.body.outcome).toBe('published')
    expect(replaced.body.written).toContainEqual({
      name: 'send.hello.example.com',
      type: 'MX',
      purpose: 'bounces',
      merged: false,
    })
    expect(foreign.content).toBe('feedback.platform.test')
    expect(foreign.previous).toBe('mx.other.test')

    const removed = await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN_CONNECTION, { id: connection.id }))
    expect(removed.body).toMatchObject({ removed: 2, restored: 1 })
    expect(connection.zones[0]!.records).toEqual([
      expect.objectContaining({ name: 'send.hello.example.com', content: 'mx.other.test', ours: null }),
    ])
  })

  test('shows what the platform could not write, and never offers to replace it', async () => {
    const { connect, domain, publish, record, dns } = world()
    const id = await domain('hello.example.com')
    connect({
      'example.com': [
        record({ name: 'send.hello.example.com', type: 'MX', content: 'route1.mx.cloudflare.net', priority: 10 }),
        record({ name: 'hello.example.com', type: 'TXT', content: 'v=spf1 -all', locked: true }),
      ],
    })
    const asked = await publish(id)
    expect(asked.body.outcome).toBe('needs_choice')
    expect(asked.body.conflicts.map((conflict: any) => conflict.name)).toEqual(['send.hello.example.com'])

    const published = await publish(id, { replace: true })
    expect(published.body.outcome).toBe('published')
    expect(published.body.written).toEqual([
      { name: 'hello.example.com', type: 'MX', purpose: 'receiving', merged: false },
    ])
    expect(published.body.conflicts).toEqual([
      {
        name: 'send.hello.example.com',
        type: null,
        purpose: 'bounces',
        kind: 'email_routing_locked',
        value: null,
        found: ['route1.mx.cloudflare.net'],
        detail:
          'Cloudflare Email Routing owns the MX records for send.hello.example.com, so they cannot be replaced from here. Turn Email Routing off for this zone in the Cloudflare dashboard, then sync this domain again.',
        replaceable: false,
      },
      {
        name: 'hello.example.com',
        type: null,
        purpose: 'spf',
        kind: 'name_taken',
        value: null,
        found: ['v=spf1 -all'],
        detail:
          'hello.example.com holds a TXT record your DNS provider has locked, so it cannot be changed from here and nothing was written. Unlock or remove it in your DNS provider, then sync this domain again.',
        replaceable: false,
      },
    ])
    expect(published.body.domain.status).toBe('pending')
    expect(published.body.domain.events.at(-1).detail).toBe(
      '1 record written through the DNS connection that holds example.com. 2 need a change at the DNS provider.',
    )
    expect((await dns(id)).body.state).toBe('conflict')
  })

  test('says which connection to choose when two can write the zone, and uses the one chosen', async () => {
    const { connect, domain, publish, dns, zoned } = world()
    const id = await domain('hello.example.com')
    const first = connect({ 'example.com': [] })
    const second = connect({ 'example.com': [] }, { subject: 'linus@example.com', account: { id: 'acct_2', name: 'Other Inc' } })
    const reading = await dns(id)
    expect(reading.body.zone).toBe('ambiguous')
    expect(reading.body.candidates.map((candidate: any) => candidate.account)).toEqual(['Example Inc', 'Other Inc'])

    const refused = await publish(id)
    expect(refused.status).toBe(422)
    expect(refused.body.error.code).toBe('dns_zone_choice')

    const unknown = await publish(id, { connectionId: 'dnsl_none' })
    expect(unknown.status).toBe(404)

    const chosen = await publish(id, { connectionId: second.id })
    expect(chosen.body).toMatchObject({ outcome: 'published', connectionId: second.id })
    expect(zoned()).toHaveLength(1)
    expect(zoned()[0]!.body).toEqual({ connectionId: second.id, zoneId: second.zones[0]!.id })
    expect(second.zones[0]!.records).toHaveLength(3)
    const again = await publish(id)
    expect(again.body).toMatchObject({ outcome: 'published', connectionId: second.id, kept: 3 })

    const held = await publish(id, { connectionId: first.id })
    expect(held.status).toBe(404)
    expect(first.zones[0]!.records).toEqual([])
  })

  test('says which records an earlier publish left in a zone', async () => {
    const { connect, domain, publish, api, dns } = world()
    const id = await domain('hello.example.com')
    connect({ 'example.com': [] })
    const pid = api.state.domains.find((held) => held.domain === 'hello.example.com')!.id
    api.state.dnsLeft[pid] = [
      {
        purpose: 'mx',
        name: 'hello.example.com',
        type: 'MX',
        content: 'inbound.old-platform.test',
        standing: 'ours',
        detail: 'It was ours and could not be taken out. Remove it at the DNS provider.',
      },
    ]
    const published = await publish(id)
    expect(published.body.left).toEqual([
      {
        name: 'hello.example.com',
        type: 'MX',
        value: 'inbound.old-platform.test',
        detail: 'It was ours and could not be taken out. Remove it at the DNS provider.',
      },
    ])
    expect((await dns(id)).body.state).toBe('ready')
  })

  test('refuses when no connection holds the zone, when the zone is not active, and for an unknown domain', async () => {
    const { connect, domain, publish, dns } = world()
    const id = await domain('hello.example.org')
    connect({ 'example.com': [] })
    const none = await publish(id)
    expect(none.status).toBe(409)
    expect(none.body.error.code).toBe('dns_no_zone')
    expect((await dns(id)).body.zone).toBe('none')

    const other = await domain('hello.example.net')
    connect({ 'example.net': [] }).zones[0]!.active = false
    const inactive = await publish(other)
    expect(inactive.status).toBe(409)
    expect(inactive.body.error.code).toBe('dns_refused')
    expect(inactive.body.error.message).toContain('The example.net zone is not answering')

    const missing = await publish('dom_none')
    expect(missing.status).toBe(404)
  })

  test('a connection that has to be allowed again makes the zone unusable', async () => {
    const { connect, domain, publish, dns, call } = world()
    const id = await domain('hello.example.com')
    connect({ 'example.com': [] }, { status: 'needs-reauth' })
    expect((await dns(id)).body.zone).toBe('unusable')
    expect((await publish(id)).body.error.code).toBe('dns_no_zone')
    const listed = await call('GET', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)
    expect(listed.body.data[0]).toMatchObject({ status: 'needs_reauth', error: 'Cloudflare no longer accepts this connection.' })
  })

  test('is not offered when one platform workspace serves every workspace, nor without the platform', async () => {
    for (const env of [{ ...ENV, PLATFORM_TENANCY: 'shared' }, { ...ENV, NEXTMAIL_API_KEY: '' }]) {
      const { call, publish } = world(env)
      const listed = await call('GET', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)
      expect(listed.body).toEqual({ object: 'list', data: [], connected: false, connectable: false })
      const started = await call('POST', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)
      expect(started.status).toBe(409)
      expect(started.body.error.code).toBe('dns_off')
      const removed = await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN_CONNECTION, { id: 'dnsl_1' }))
      expect(removed.body.error.code).toBe('dns_off')
      const published = await publish('dom_02')
      expect(published.body.error.code).toBe('dns_off')
      const reading = await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN_DNS, { id: 'dom_02' }))
      expect(reading.body).toMatchObject({ connected: false, zone: null, candidates: [] })
    }
  })

  test('is not offered while the platform has DNS connections switched off', async () => {
    const { call, api, returnsHere } = world()
    returnsHere()
    await call('GET', API_PATHS.DASHBOARD_DOMAINS)
    api.state.dnsConfigured = false
    const listed = await call('GET', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)
    expect(listed.body).toMatchObject({ connected: false, connectable: false })
    const started = await call('POST', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)
    expect(started.body.error.code).toBe('dns_off')
  })

  test('links a domain the platform does not hold yet before it publishes', async () => {
    const { publish, connect, call, api } = world()
    await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      from: 'Acme <hello@mail.example.com>',
      to: 'ada@example.com',
      subject: 'Hi',
      text: 'Hello',
    })
    connect({ 'example.com': [] })
    const published = await publish('dom_02')
    expect(published.status).toBe(200)
    expect(published.body.outcome).toBe('published')
    expect(api.state.domains.map((domain) => domain.domain)).toContain('news.example.com')
  })

  test('an import from Resend offers the publish for a moved domain whose zone a connection writes', async () => {
    const { call, connect, imported, publish, store } = world()
    await call('GET', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)
    connect({ 'acme.dev': [] })
    const done = await imported(['domains'])
    expect(done.status).toBe('completed')
    const domains = done.report.find((entry: any) => entry.resource === 'domains')
    expect(domains).toMatchObject({ found: 3, created: 2, reused: 1, skipped: 0 })
    const offers = domains.notes.filter((note: any) => note.domainId !== null)
    expect(offers).toHaveLength(1)
    const moved = (await store.list('domains', { workspaceId: 'ws_demo', filters: { name: 'acme.dev' }, limit: 1, offset: 0 })).rows[0]!
    expect(offers[0]).toEqual({
      name: 'acme.dev',
      reason: 'A DNS connection can write its zone, so its records can be published for you instead of copied by hand.',
      domainId: moved.id,
    })
    expect(domains.notes.filter((note: any) => note.domainId === null).map((note: any) => note.name)).toEqual([
      'loja.example.com.br',
    ])
    const published = await publish(moved.id)
    expect(published.body).toMatchObject({ outcome: 'published', zoneName: 'acme.dev' })
    expect(published.body.domain.status).toBe('verified')
  })

  test('an import offers nothing while no connection writes the zone, and old notes read without a domain', async () => {
    const { imported, store } = world()
    const done = await imported(['domains'])
    const domains = done.report.find((entry: any) => entry.resource === 'domains')
    expect(domains.notes.every((note: any) => note.domainId === null)).toBe(true)
    const row = (await store.list('imports', { workspaceId: 'ws_demo', limit: 1, offset: 0 })).rows[0]!
    expect(row.report.domains.notes.every((note) => note.domainId === undefined)).toBe(true)
  })
})
