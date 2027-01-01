import {
  claimConnection,
  inspectDomainDns,
  listConnections,
  publishDomain,
  removeConnection,
  startConnection,
} from '#api/lib/dashboard/domain-dns'
import {
  DASHBOARD_DEMO_USER_ID,
  DASHBOARD_GLOBAL_SCOPE,
  DASHBOARD_ROLE_SCOPES,
  DASHBOARD_SERVER_ROW_ID,
} from '#api/constants/dashboard'
import type {
  DashboardActor,
  DashboardContext,
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import { dashboardPorts, platformPortsOf, vaultOf } from '#api/lib/dashboard/ports'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { fakeDnsAllow } from '#api/testing/fake-platform-dns'
import { beforeEach, describe, expect, test } from 'bun:test'
import { fakePlatform } from '#api/testing/fake-platform'
import { createDomain } from '#api/lib/dashboard/domains'
import { APP_PATHS } from '#api/constants/app-paths'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { sqliteD1 } from '#api/testing/sqlite-d1'

const NOW = 1_765_000_000_000
const OWNER = 'nm_live_owner'
const APP = 'https://mail.acme.test'
const ENV: DashboardEnv = {
  SELF_HOSTED: 'on',
  PLATFORM_TENANCY: 'shared',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: APP,
  APP_URL: APP,
  AUTH_SECRET: 'a secret that is long enough to seal with',
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(NOW)),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(NOW)),
}

let makeStore = STORES.memory!

const actorOf = (workspaceId: string, userId: string): DashboardActor => ({
  kind: 'session',
  workspaceId,
  userId,
  keyId: null,
  name: 'Ada',
  email: 'ada@example.com',
  image: null,
  role: 'owner',
  scopes: DASHBOARD_ROLE_SCOPES.owner,
  domainId: null,
  mode: 'live',
})

const world = async (env: DashboardEnv = ENV) => {
  const store = makeStore()
  const api = fakePlatform(OWNER, () => NOW)
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => NOW,
    sleep: async () => {},
    vault: vaultOf(ENV.AUTH_SECRET ?? ''),
  }
  const platform = dashboardPlatform(env, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, env, store),
    selfHosted: true,
    apiUrl: APP,
    appUrl: APP,
    sign: (value) => signedWith(ENV.AUTH_SECRET ?? '', value),
  }
  const stamped = { createdAt: NOW, updatedAt: NOW }
  const demo = (await store.get('workspaces', 'ws_demo', 'ws_demo'))!
  const named = (ownerUserId: string | null) =>
    store.put('server', {
      id: DASHBOARD_SERVER_ROW_ID,
      workspaceId: DASHBOARD_GLOBAL_SCOPE,
      ...stamped,
      ownerUserId,
    } as never)
  await named(DASHBOARD_DEMO_USER_ID)
  await store.put('workspaces', {
    ...demo,
    id: 'ws_guest',
    workspaceId: 'ws_guest',
    slug: 'guest',
    name: 'Guest',
  })
  const [owner] = await store.rows('members', {
    workspaceId: 'ws_demo',
    filters: { role: 'owner' },
    limit: 1,
    offset: 0,
  })
  await store.put('members', {
    ...owner!,
    ...stamped,
    id: 'mem_guest',
    userId: 'user_guest',
    workspaceId: 'ws_guest',
  })
  const as = (workspaceId: string, userId: string): DashboardContext =>
    ({ store, ports, actor: actorOf(workspaceId, userId) }) as DashboardContext
  const held = (zones: string[]) =>
    api.state.dnsConnections.push({
      id: 'dnsl_1',
      workspace: api.state.keys[OWNER]!,
      provider: 'cloudflare',
      subject: 'ada@example.com',
      account: { id: 'acct_1', name: 'Example Inc' },
      status: 'active',
      zones: zones.map((name) => ({ id: `zone_${name}`, name, active: true, records: [] })),
      createdAt: new Date(NOW).toISOString(),
    })
  return {
    store,
    api,
    ports,
    as,
    held,
    named,
    ours: as('ws_demo', DASHBOARD_DEMO_USER_ID),
    theirs: as('ws_guest', 'user_guest'),
  }
}

const refusalOf = async (asked: Promise<unknown>): Promise<string> => {
  try {
    await asked
    return ''
  } catch (error) {
    return (error as { code: string }).code
  }
}

describe.each(Object.keys(STORES))(
  'DNS connections on a server with a key of its own on the %s store',
  (kind) => {
    beforeEach(() => {
      makeStore = STORES[kind]!
    })

    test('are made and used by a workspace of the one who owns the server, with that key', async () => {
      const { api, ours } = await world()
      expect(await listConnections(ours)).toMatchObject({
        data: [],
        connected: true,
        connectable: true,
      })
      await startConnection(ours)
      const started = api.state.calls.find(
        (call) => call.method === 'POST' && call.path === '/dns-connections',
      )!
      expect(started.key).toBe(OWNER)
      expect(started.body.returnUrl).toBe(`${APP}${APP_PATHS.DASHBOARD_DNS_RETURN}`)
      expect(api.state.dnsReturnOrigins).toEqual([APP])
      const code = new URL(fakeDnsAllow(api.state, 'dnsc_own')).searchParams.get('dnsClaim')!
      expect(await claimConnection(ours, { code })).toMatchObject({
        status: 'active',
        account: 'ada@example.com',
      })
      expect((await listConnections(ours)).data).toHaveLength(1)
    })

    test('write the records of a domain of that workspace, which is then verified', async () => {
      const { api, held, ours } = await world()
      held(['acme.test'])
      const { id } = await createDomain(ours, { name: 'send.acme.test' } as never)
      expect(await inspectDomainDns(ours, { id })).toMatchObject({
        connected: true,
        zone: 'resolved',
        zoneName: 'acme.test',
      })
      const published = await publishDomain(ours, { id, replace: false })
      expect(published).toMatchObject({
        outcome: 'published',
        zoneName: 'acme.test',
        domain: { status: 'verified' },
      })
      expect(api.state.dnsConnections[0]!.zones[0]!.records.length).toBeGreaterThan(0)
      expect(await removeConnection(ours, { id: 'dnsl_1' })).toMatchObject({ deleted: true })
      expect(api.state.dnsConnections).toEqual([])
    })

    test("are nobody else's: another workspace sees none, and can neither make, take, use nor remove one", async () => {
      const { api, held, ours, theirs } = await world()
      held(['acme.test'])
      const { id } = await createDomain(theirs, { name: 'shop.acme.test' } as never)
      const before = api.state.calls.length
      expect(await listConnections(theirs)).toEqual({
        object: 'list',
        data: [],
        connected: false,
        connectable: false,
      })
      expect(await inspectDomainDns(theirs, { id })).toMatchObject({
        connected: false,
        zone: null,
        zoneName: null,
        candidates: [],
      })
      expect(await refusalOf(startConnection(theirs))).toBe('dns_off')
      expect(await refusalOf(publishDomain(theirs, { id, replace: true }))).toBe('dns_off')
      expect(await refusalOf(removeConnection(theirs, { id: 'dnsl_1' }))).toBe('dns_off')
      expect(api.state.calls.length).toBe(before)
      expect(api.state.dnsConnections[0]!.zones[0]!.records).toEqual([])

      await startConnection(ours)
      const code = new URL(fakeDnsAllow(api.state, 'dnsc_forwarded')).searchParams.get('dnsClaim')!
      expect(await refusalOf(claimConnection(theirs, { code }))).toBe('dns_off')
      expect(api.state.dnsClaims).toHaveLength(1)
      expect(api.state.dnsConnections).toHaveLength(1)
    })

    test('stay off for the owner of the server in a workspace that somebody else owns', async () => {
      const { as } = await world()
      const visiting = as('ws_guest', DASHBOARD_DEMO_USER_ID)
      expect(await listConnections(visiting)).toMatchObject({ connected: false })
      expect(await refusalOf(startConnection(visiting))).toBe('dns_off')
    })

    test('stay off while nobody is known to own the server', async () => {
      const { named, ours } = await world()
      await named(null)
      expect(await listConnections(ours)).toMatchObject({ data: [], connected: false })
      expect(await refusalOf(startConnection(ours))).toBe('dns_off')
    })

    test('stay off where one key serves every workspace and nobody hosts the server', async () => {
      const { ports } = await world({ ...ENV, SELF_HOSTED: '' })
      expect(ports.dns).toBeNull()
    })
  },
)
