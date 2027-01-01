import { describe, expect, test } from 'bun:test'
import { DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import { publishDomain } from '#api/lib/dashboard/domain-dns'
import { domainsLooked } from '#api/lib/dashboard/domain-looks'
import { createDomain, domainLooked, removeDomain, updateDomain, verifyDomain } from '#api/lib/dashboard/domains'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardContext,
  DashboardDomainLinked,
  DashboardDomainPort,
  DashboardDomainRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardRefusal } from '#api/types/types/dashboard-sets'

const WORKSPACE = 'ws_demo'
const OTHERS = 'ws_others'
const NAME = 'mail.example.org'
const NOW = Date.UTC(2026, 11, 31, 10, 0, 0)

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(NOW)),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(NOW)),
}

const domainRow = (given: Partial<DashboardDomainRow> = {}): DashboardDomainRow => ({
  id: 'dom_1',
  workspaceId: WORKSPACE,
  createdAt: NOW,
  updatedAt: NOW,
  name: NAME,
  region: 'us-east-1',
  status: 'pending',
  openTracking: true,
  clickTracking: false,
  platformDomainId: 'there',
  platformRouteId: 'linked',
  records: [],
  events: [],
  ...given,
})

const verified = ({ platformRouteId }: DashboardDomainRow): DashboardDomainLinked => ({
  platformDomainId: 'there',
  platformRouteId,
  status: 'verified',
  records: [],
  detail: 'Good',
})

const worldOf = (kind: string) => {
  const store = STORES[kind]!()
  const clock = { now: NOW }
  const asked: string[] = []
  const removed: DashboardDomainRow[] = []
  const meanwhile: { act: (() => Promise<unknown>) | null } = { act: null }
  const answering = async (call: string, row: DashboardDomainRow): Promise<DashboardDomainLinked> => {
    asked.push(`${call} ${row.name} ${row.platformRouteId}`)
    const { act } = meanwhile
    meanwhile.act = null
    await act?.()
    return verified(row)
  }
  const domains: DashboardDomainPort = {
    add: (row) => answering('add', row),
    check: (row) => answering('check', row),
    look: (row) => answering('look', row),
    remove: async (row) => {
      removed.push(row)
    },
  }
  const ports: DashboardPorts = { ...dashboardPorts(), now: () => clock.now, domains }
  const context: DashboardContext = {
    actor: {
      kind: 'session',
      workspaceId: WORKSPACE,
      userId: 'user_test',
      keyId: null,
      name: 'Owner',
      email: 'owner@example.com',
      image: null,
      role: 'owner',
      scopes: DASHBOARD_ROLE_SCOPES.owner,
      domainId: null,
      mode: 'live',
    },
    store,
    ports,
  }
  const put = async (given: Partial<DashboardDomainRow> = {}) => {
    const row = domainRow(given)
    await store.put('domains', row)
    return row
  }
  const rowNow = (id = 'dom_1') => store.get('domains', WORKSPACE, id)
  return { asked, clock, context, domains, meanwhile, ports, put, removed, rowNow, store }
}

for (const kind of Object.keys(STORES)) {
  describe(`a domain that changes while it is asked about on ${kind}`, () => {
    test('is asked about again, so an older answer never undoes a newer change', async () => {
      const { asked, clock, context, meanwhile, put, rowNow, store } = worldOf(kind)
      const row = await put()
      meanwhile.act = () =>
        store.amend('domains', WORKSPACE, row.id, {
          at: clock.now,
          set: { platformRouteId: 'linked+receiving', openTracking: false },
        })
      expect(await domainLooked(context, row)).toMatchObject({ platformRouteId: 'linked+receiving' })
      expect(asked).toEqual([`look ${NAME} linked`, `look ${NAME} linked+receiving`])
      expect(await rowNow()).toMatchObject({
        status: 'verified',
        platformRouteId: 'linked+receiving',
        openTracking: false,
        events: [{ detail: 'Good' }],
      })
    })

    test('stays removed, and what a look made for it meanwhile is taken back', async () => {
      const { context, meanwhile, put, removed, rowNow } = worldOf(kind)
      const row = await put({ platformDomainId: null })
      meanwhile.act = () => removeDomain(context, { id: row.id })
      expect(await domainLooked(context, row)).toBeNull()
      expect(await rowNow()).toBeNull()
      expect(removed.map(({ platformDomainId }) => platformDomainId)).toEqual([null, 'there'])
    })

    test('is left at the service when somebody else has its name by then', async () => {
      const { context, meanwhile, put, removed, store } = worldOf(kind)
      const row = await put()
      meanwhile.act = async () => {
        await store.remove('domains', WORKSPACE, row.id)
        await put({ id: 'dom_2', workspaceId: OTHERS })
      }
      expect(await domainLooked(context, row)).toBeNull()
      expect(removed).toEqual([])
    })

    test('answers a check that it is gone, even when nothing can be taken back', async () => {
      const { context, domains, meanwhile, put, store } = worldOf(kind)
      const row = await put()
      domains.remove = () => Promise.reject(refused('platform_unreachable'))
      meanwhile.act = () => store.remove('domains', WORKSPACE, row.id)
      await expect(verifyDomain(context, { id: row.id })).rejects.toMatchObject({ code: 'not_found' })
    })

    test('answers whoever added it that it is gone, and leaves nothing at the service', async () => {
      const { context, meanwhile, removed, store } = worldOf(kind)
      meanwhile.act = async () => {
        const [added] = await store.findMany('domains', 'name', NAME)
        await store.remove('domains', WORKSPACE, added!.id)
      }
      await expect(
        createDomain(context, { name: NAME, region: 'us-east-1', openTracking: true, clickTracking: false }),
      ).rejects.toMatchObject({ code: 'not_found' })
      expect(removed).toMatchObject([{ name: NAME, platformDomainId: 'there' }])
    })

    test('keeps a setting that was changed while its records were published', async () => {
      const { asked, context, meanwhile, ports, put, rowNow } = worldOf(kind)
      const row = await put({ status: 'verified' })
      ports.dns = {
        publish: async () => ({
          outcome: 'published',
          zoneName: 'example.org',
          connectionId: null,
          written: [],
          kept: 3,
          conflicts: [],
          failures: [],
          left: [],
        }),
      } as unknown as DashboardPorts['dns']
      meanwhile.act = () => updateDomain(context, { id: row.id, clickTracking: true })
      const { domain } = await publishDomain(context, { id: row.id, replace: false })
      expect(domain).toMatchObject({ clickTracking: true, status: 'verified' })
      expect(asked).toHaveLength(2)
      const now = await rowNow()
      expect(now).toMatchObject({ clickTracking: true })
      expect(now?.events).toHaveLength(1)
    })
  })

  describe(`the looks at the domains on ${kind}`, () => {
    const looksOf = () => ({ at: new Map<string, number>(), doubted: new Set<string>() })
    const askOf = (clock: { now: number }) => ({
      now: () => clock.now,
      from: clock.now,
      isOurs: ({ platformDomainId }: DashboardDomainRow) => platformDomainId === 'there',
    })

    test('ask nothing about a domain that was removed since they began', async () => {
      const { asked, clock, context, meanwhile, put, store } = worldOf(kind)
      await put({ id: 'dom_1', name: 'one.example.org', updatedAt: NOW - 2 })
      await put({ id: 'dom_2', name: 'two.example.org', updatedAt: NOW - 1 })
      await put({ id: 'dom_3', name: 'three.example.org' })
      meanwhile.act = () => store.remove('domains', WORKSPACE, 'dom_2')
      await domainsLooked({ ...context, platform: null }, looksOf(), askOf(clock))
      expect(asked).toEqual(['look one.example.org linked', 'look three.example.org linked'])
    })

    test('come back to a domain in doubt when the service did not answer, and not when it refused', async () => {
      const { clock, context, domains, put, rowNow } = worldOf(kind)
      await put()
      const looks = looksOf()
      const said = async () => (await rowNow())!.events.map(({ detail }) => detail)
      const saying = async (refusal: DashboardRefusal) => {
        domains.look = () => Promise.reject(refusedBecause(refusal, `It says ${refusal}.`))
        looks.doubted.add(NAME)
        await domainsLooked({ ...context, platform: null }, looks, askOf(clock))
        return [...looks.doubted]
      }
      expect(await saying('platform_unreachable')).toEqual([NAME])
      expect(await said()).toEqual([])
      expect(await saying('domain_refused')).toEqual([])
      await saying('domain_refused')
      expect(await said()).toEqual(['It says domain_refused.'])
      domains.look = async (row) => verified(row)
      looks.doubted.add(NAME)
      await domainsLooked({ ...context, platform: null }, looks, askOf(clock))
      expect([...looks.doubted]).toEqual([])
    })
  })
}
