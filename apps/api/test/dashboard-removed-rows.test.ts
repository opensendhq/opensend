import { describe, expect, test } from 'bun:test'
import { DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import { audiencesCreate, audiencesRemove } from '#api/lib/dashboard/audiences'
import {
  audiencesJoin,
  audiencesLeave,
  contactsCreate,
  contactsRemove,
  contactsUpdate,
} from '#api/lib/dashboard/contacts'
import { DashboardError } from '#api/lib/dashboard/errors'
import { createDomain, updateDomain, verifyDomain } from '#api/lib/dashboard/domains'
import { membersInvite, membersUpdate } from '#api/lib/dashboard/members'
import { ensureHome } from '#api/lib/dashboard/membership'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import {
  webhooksCreate,
  webhooksList,
  webhooksRemove,
  webhooksTest,
  webhooksUpdate,
} from '#api/lib/dashboard/webhooks'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardContext,
  DashboardDomainLinked,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}

const VERIFIED: DashboardDomainLinked = {
  status: 'verified',
  records: [],
  platformDomainId: 'dom_platform',
  platformRouteId: null,
  detail: '',
}

const worldOf = async (kind: string, changes: Partial<DashboardPorts> = {}) => {
  const store = STORES[kind]!()
  const ports: DashboardPorts = { ...dashboardPorts(), ...changes }
  const workspaceId = await ensureHome(store, ports, {
    id: 'user_test',
    name: 'Owner',
    email: 'owner@example.com',
    image: null,
  })
  const home = await store.get('workspaces', workspaceId, workspaceId)
  if (home) await store.put('workspaces', { ...home, plan: { ...home.plan, id: 'pro', name: 'Pro' } })
  const context: DashboardContext = {
    store,
    ports,
    actor: {
      kind: 'session',
      workspaceId,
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
  }
  return { store, ports, workspaceId, context }
}

const afterRead = (
  store: DashboardStore,
  watched: DashboardCollection,
  change: () => Promise<unknown>,
): DashboardStore => {
  let done = false
  const get = async (collection: DashboardCollection, workspaceId: string, id: string) => {
    const row = await store.get(collection, workspaceId, id)
    if (!done && collection === watched) {
      done = true
      await change()
    }
    return row
  }
  return { ...store, get: get as DashboardStore['get'] }
}

const codeOf = async (work: Promise<unknown>): Promise<string> => {
  try {
    await work
    return 'done'
  } catch (error) {
    return error instanceof DashboardError ? error.code : String(error)
  }
}

describe.each(Object.keys(STORES))('what was removed stays removed, on the %s store', (kind) => {
  const hooked = async () => {
    const world = await worldOf(kind)
    const hook: any = await runDashboardMethod(webhooksCreate, world.context, {
      url: 'https://example.com/hooks/mail',
      events: ['email.delivered'],
    })
    return { ...world, hook }
  }

  test('a webhook deleted while its endpoint holds the request open is not written back', async () => {
    const { store, ports, workspaceId, context, hook } = await hooked()
    ports.post = async () => {
      await runDashboardMethod(webhooksRemove, context, { id: hook.id })
      return new Response(null, { status: 200 })
    }
    await runDashboardMethod(webhooksTest, context, { id: hook.id })
    expect(await store.get('webhooks', workspaceId, hook.id)).toBeNull()
  })

  test('a webhook switched off or moved while its endpoint holds the request open keeps the change', async () => {
    const { store, ports, workspaceId, context, hook } = await hooked()
    ports.post = async () => {
      await runDashboardMethod(webhooksUpdate, context, {
        id: hook.id,
        url: 'https://example.org/elsewhere',
        status: 'disabled',
      })
      return new Response(null, { status: 204 })
    }
    await runDashboardMethod(webhooksTest, context, { id: hook.id })
    expect(await store.get('webhooks', workspaceId, hook.id)).toMatchObject({
      status: 'disabled',
      url: 'https://example.org/elsewhere',
      lastStatus: 204,
    })
  })

  test('closing a workspace while a delivery is on its way leaves nothing of it behind', async () => {
    const { store, ports, workspaceId, context, hook } = await hooked()
    ports.post = async () => {
      await store.removeWorkspace(workspaceId)
      return new Response(null, { status: 500 })
    }
    await runDashboardMethod(webhooksTest, context, { id: hook.id })
    const left: DashboardCollection[] = ['webhooks', 'webhook_deliveries']
    for (const collection of left) {
      expect((await store.list(collection, { workspaceId, limit: 10, offset: 0 })).total).toBe(0)
    }
  })

  test('a webhook deleted while it is being changed is not written back, and a changed one is found by its new address', async () => {
    const { store, workspaceId, context, hook } = await hooked()
    await runDashboardMethod(webhooksUpdate, context, { id: hook.id, url: 'https://example.org/moved' })
    const found: any = await runDashboardMethod(webhooksList, context, { search: 'example.org/moved' })
    expect(found.data.map((row: { id: string }) => row.id)).toEqual([hook.id])
    const racing = afterRead(store, 'webhooks', () => store.remove('webhooks', workspaceId, hook.id))
    const answer = await codeOf(
      runDashboardMethod(webhooksUpdate, { ...context, store: racing }, { id: hook.id, status: 'enabled' }),
    )
    expect(answer).toBe('not_found')
    expect(await store.get('webhooks', workspaceId, hook.id)).toBeNull()
  })

  test('a teammate removed while their role is being changed is not let back in', async () => {
    const { store, workspaceId, context } = await worldOf(kind)
    const invited: any = await runDashboardMethod(membersInvite, context, {
      email: 'grace@example.com',
      role: 'member',
    })
    await store.adjust('members', workspaceId, invited.id, {
      at: Date.now(),
      set: { userId: 'user_grace', status: 'active' },
    })
    const racing = afterRead(store, 'members', () => store.remove('members', workspaceId, invited.id))
    const answer = await codeOf(
      runDashboardMethod(membersUpdate, { ...context, store: racing }, { id: invited.id, role: 'admin' }),
    )
    expect(answer).toBe('not_found')
    expect(await store.get('members', workspaceId, invited.id)).toBeNull()
  })

  test('a person who joins while their invitation is changed stays joined', async () => {
    const { store, workspaceId, context } = await worldOf(kind)
    const invited: any = await runDashboardMethod(membersInvite, context, {
      email: 'grace@example.com',
      role: 'member',
    })
    const racing = afterRead(store, 'members', () =>
      store.adjust('members', workspaceId, invited.id, {
        at: Date.now(),
        set: { userId: 'user_grace', status: 'active' },
      }),
    )
    await runDashboardMethod(membersUpdate, { ...context, store: racing }, { id: invited.id, role: 'viewer' })
    expect(await store.get('members', workspaceId, invited.id)).toMatchObject({
      role: 'viewer',
      status: 'active',
      userId: 'user_grace',
    })
  })

  const held = async () => {
    const world = await worldOf(kind)
    const domain = await createDomain(world.context, {
      name: 'mail.example.com',
      region: 'us-east-1',
      openTracking: true,
      clickTracking: true,
    })
    return { ...world, domain }
  }

  test('a domain deleted while it is being checked is not written back', async () => {
    const { store, ports, workspaceId, context, domain } = await held()
    ports.domains = {
      add: async () => VERIFIED,
      check: async () => {
        await store.remove('domains', workspaceId, domain.id)
        return VERIFIED
      },
      remove: async () => undefined,
    }
    expect(await codeOf(verifyDomain(context, { id: domain.id }))).toBe('not_found')
    expect(await store.get('domains', workspaceId, domain.id)).toBeNull()
  })

  test('a change made while a domain is being checked is kept', async () => {
    const { store, ports, workspaceId, context, domain } = await held()
    ports.domains = {
      add: async () => VERIFIED,
      check: async () => {
        await updateDomain(context, { id: domain.id, openTracking: false })
        return VERIFIED
      },
      remove: async () => undefined,
    }
    const checked = await verifyDomain(context, { id: domain.id })
    expect(checked).toMatchObject({ status: 'verified', openTracking: false })
    expect(await store.get('domains', workspaceId, domain.id)).toMatchObject({
      status: 'verified',
      openTracking: false,
      clickTracking: true,
    })
  })

  test('a domain deleted while its tracking is being changed is not written back', async () => {
    const { store, workspaceId, context, domain } = await held()
    const racing = afterRead(store, 'domains', () => store.remove('domains', workspaceId, domain.id))
    const answer = await codeOf(
      updateDomain({ ...context, store: racing }, { id: domain.id, openTracking: false }),
    )
    expect(answer).toBe('not_found')
    expect(await store.get('domains', workspaceId, domain.id)).toBeNull()
  })

  const listed = async () => {
    const world = await worldOf(kind)
    const news: any = await runDashboardMethod(audiencesCreate, world.context, { name: 'News' })
    const offers: any = await runDashboardMethod(audiencesCreate, world.context, { name: 'Offers' })
    const ada: any = await runDashboardMethod(contactsCreate, world.context, {
      email: 'ada@example.com',
      firstName: 'Ada',
      audienceIds: [news.id],
    })
    const removed = () => runDashboardMethod(contactsRemove, world.context, { id: ada.id })
    const left = async () => {
      const rows = await Promise.all(
        (['contacts', 'memberships'] as const).map((collection) =>
          world.store.list(collection, { workspaceId: world.workspaceId, limit: 50, offset: 0 }),
        ),
      )
      const audiences = await world.store.list('audiences', {
        workspaceId: world.workspaceId,
        limit: 50,
        offset: 0,
      })
      const home = await world.store.get('workspaces', world.workspaceId, world.workspaceId)
      return {
        rows: rows.map((page) => page.total),
        counted: audiences.rows.map((audience) => audience.contacts),
        people: home?.usage.contacts,
      }
    }
    return { ...world, news, offers, ada, removed, left }
  }

  const NOTHING_LEFT = { rows: [0, 0], counted: [0, 0], people: 0 }

  test.each([
    ['its name is being changed', contactsUpdate, (w: any) => ({ id: w.ada.id, firstName: 'Augusta' })],
    ['it is being put in an audience', audiencesJoin, (w: any) => ({ id: w.offers.id, contact: w.ada.id })],
    ['it is being taken out of one', audiencesLeave, (w: any) => ({ id: w.news.id, contact: w.ada.id })],
  ] as const)('a contact deleted while %s is not written back', async (_when, method, inputOf) => {
    const world = await listed()
    const racing = afterRead(world.store, 'contacts', world.removed)
    const answer = await codeOf(
      runDashboardMethod(method as any, { ...world.context, store: racing }, inputOf(world)),
    )
    expect(answer).toBe('not_found')
    expect(await world.left()).toEqual(NOTHING_LEFT)
  })

  test('a contact deleted while its audience is being deleted is not written back', async () => {
    const world = await listed()
    let done = false
    const getMany = (async (collection: DashboardCollection, workspaceId: string, ids: string[]) => {
      const rows = await world.store.getMany(collection, workspaceId, ids)
      if (!done && collection === 'contacts') {
        done = true
        await world.removed()
      }
      return rows
    }) as DashboardStore['getMany']
    await runDashboardMethod(
      audiencesRemove,
      { ...world.context, store: { ...world.store, getMany } },
      { id: world.news.id },
    )
    expect(done).toBe(true)
    expect((await world.left()).rows).toEqual([0, 0])
  })
})
