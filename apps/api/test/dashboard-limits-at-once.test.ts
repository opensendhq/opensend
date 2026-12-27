import { describe, expect, test } from 'bun:test'
import { DASHBOARD_LIMIT_IDS, DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import { FAKE_IMAGE_PNG } from '#api/constants/fake-images'
import { memoryFiles } from '#api/lib/dashboard/files'
import { ensureHome } from '#api/lib/dashboard/membership'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardMethods } from '#api/lib/dashboard/methods'
import { planLimitsOf } from '#api/lib/dashboard/plan-usage'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardContext, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardFilesPort } from '#api/types/interfaces/dashboard-images'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const TRIP_MS = 2
const PUT_MS = 20
const PLACES = 3
const CALLS = 12
const KINDS = ['memory', 'd1']

const slowed = (store: DashboardStore): DashboardStore =>
  new Proxy(store, {
    get(target, name) {
      const real = Reflect.get(target, name)
      if (typeof real !== 'function') return real
      return async (...given: unknown[]) => {
        await Bun.sleep(TRIP_MS)
        return real.apply(target, given)
      }
    },
  })

const pictureOf = (number: number): string =>
  Buffer.concat([Buffer.from(FAKE_IMAGE_PNG, 'base64'), Buffer.alloc(8, number)]).toString('base64')

const PICTURE_BYTES = Buffer.from(pictureOf(1), 'base64').byteLength

const worldOf = async (kind: string, given: DashboardFilesPort = memoryFiles()) => {
  const objects = new Set<string>()
  const files: DashboardFilesPort = {
    ...given,
    put: async (key, bytes, type) => {
      await Bun.sleep(PUT_MS)
      await given.put(key, bytes, type)
      objects.add(key)
    },
    remove: async (keys) => {
      await given.remove(keys)
      for (const key of keys) objects.delete(key)
    },
  }
  const kept = kind === 'd1' ? d1DashboardStore(sqliteD1()) : memoryDashboardStore()
  const ports: DashboardPorts = { ...dashboardPorts(), apiUrl: 'https://api.example.com', files }
  const workspaceId = await ensureHome(kept, ports, {
    id: 'user_test', name: 'Owner', email: 'owner@example.com', image: null,
  })
  const context: DashboardContext = {
    store: slowed(kept),
    ports,
    actor: {
      kind: 'session', workspaceId, userId: 'user_test', keyId: null, name: 'Owner', email: 'owner@example.com', image: null, role: 'owner', scopes: DASHBOARD_ROLE_SCOPES.owner, domainId: null, mode: 'live',
    },
  }
  const call = async (name: string, input: Record<string, unknown>): Promise<any> => {
    const method = dashboardMethods().find((each) => each.name === name)
    if (!method) throw new Error(`there is no method ${name}`)
    return runDashboardMethod(method, context, input)
  }
  const workspace = async () => (await kept.get('workspaces', workspaceId, workspaceId))!
  const usage = async (id: string) => (await workspace()).usage[id] ?? 0
  const leaving = async (id: string, places: number) => {
    const limit = planLimitsOf(await workspace())[id]!
    await kept.adjust('workspaces', workspaceId, workspaceId, {
      at: Date.now(),
      set: { [`usage.${id}`]: limit - places },
    })
    return limit
  }
  const held = (collection: DashboardCollection) =>
    kept.rows(collection, { workspaceId, limit: 1000, offset: 0 })
  const stored = () => objects.size
  return { call, files, held, leaving, stored, usage }
}

const outcomesOf = async (calls: Promise<any>[]) => {
  const settled = await Promise.allSettled(calls)
  return {
    done: settled.flatMap((each) => (each.status === 'fulfilled' ? [each.value] : [])),
    refused: settled.flatMap((each) => (each.status === 'rejected' ? [each.reason.code as string] : [])),
  }
}

describe.each(KINDS)('a plan limit when many calls come at once (%s)', (kind) => {
  test('lets in as many contacts as there is room for, and the others leave nothing behind', async () => {
    const world = await worldOf(kind)
    const { id: audienceId } = await world.call('audiences.create', { name: 'Newsletter' })
    const limit = await world.leaving(DASHBOARD_LIMIT_IDS.CONTACTS, PLACES)
    const { done, refused } = await outcomesOf(
      Array.from({ length: CALLS }, (_, at) =>
        world.call('contacts.create', { email: `person${at}@example.com`, audienceIds: [audienceId] }),
      ),
    )
    expect(done).toHaveLength(PLACES)
    expect(refused).toEqual(Array.from({ length: CALLS - PLACES }, () => 'contact_limit'))
    expect(await world.usage(DASHBOARD_LIMIT_IDS.CONTACTS)).toBe(limit)
    expect((await world.held('contacts')).map(({ id }) => id).sort()).toEqual(done.map(({ id }) => id).sort())
    expect(await world.held('memberships')).toHaveLength(PLACES)
    expect((await world.call('audiences.get', { id: audienceId })).contacts).toBe(PLACES)
    await world.call('contacts.remove', { id: done[0].id })
    expect(await world.call('contacts.create', { email: 'late@example.com' })).toMatchObject({ email: 'late@example.com' })
  })

  test('holds an automation that adds people to the same room', async () => {
    const world = await worldOf(kind)
    const { id: audienceId } = await world.call('audiences.create', { name: 'Newsletter' })
    const { id } = await world.call('automations.create', {
      name: 'Joiners',
      trigger: { kind: 'event', event: 'signed.up' },
      steps: [{ id: 'join', kind: 'add_to_audience', audienceId, next: null }],
    })
    await world.call('automations.publish', { id })
    const limit = await world.leaving(DASHBOARD_LIMIT_IDS.CONTACTS, 1)
    await Promise.all(
      Array.from({ length: 4 }, (_, at) =>
        world.call('events.send', { name: 'signed.up', email: `person${at}@example.com` }),
      ),
    )
    const runs = (await world.call('runs.list', { automationId: id })).data as { status: string }[]
    expect(runs.map(({ status }) => status).sort()).toEqual(['completed', 'failed', 'failed', 'failed'])
    expect(await world.usage(DASHBOARD_LIMIT_IDS.CONTACTS)).toBe(limit)
    expect(await world.held('contacts')).toHaveLength(1)
  })

  test('keeps as many pictures as fit, and stores no file of the others', async () => {
    const world = await worldOf(kind)
    const limit = await world.leaving(DASHBOARD_LIMIT_IDS.STORAGE, PICTURE_BYTES + 1)
    const { done, refused } = await outcomesOf(
      [1, 2, 3].map((number) =>
        world.call('images.upload', { name: `${number}.png`, content: pictureOf(number) }),
      ),
    )
    expect(done).toHaveLength(1)
    expect(refused).toEqual(['storage_full', 'storage_full'])
    expect(await world.usage(DASHBOARD_LIMIT_IDS.STORAGE)).toBe(limit - 1)
    expect(await world.held('images')).toHaveLength(1)
    const [entry, ...others] = await world.held('stored_files')
    expect(others).toEqual([])
    expect((await world.files.get((entry as { key: string }).key))?.size).toBe(PICTURE_BYTES)
  })

  test('counts a picture that comes twice at once, once, and keeps neither when it does not fit', async () => {
    const world = await worldOf(kind)
    const twice = () =>
      outcomesOf([1, 2, 3, 1, 2, 3].map((number) =>
        world.call('images.upload', { name: `${number}.png`, content: pictureOf(number) }),
      ))
    const limit = await world.leaving(DASHBOARD_LIMIT_IDS.STORAGE, PICTURE_BYTES + 1)
    const { done, refused } = await twice()
    expect(new Set(done.map(({ id }) => id)).size).toBe(1)
    expect([...new Set(refused)]).toEqual(['storage_full'])
    expect(done.length + refused.length).toBe(6)
    expect(await world.usage(DASHBOARD_LIMIT_IDS.STORAGE)).toBe(limit - 1)
    expect(await world.held('images')).toHaveLength(1)
    expect(await world.held('stored_files')).toHaveLength(1)
    expect(world.stored()).toBe(1)
  })

  test('gives the room back when a picture could not be stored', async () => {
    const files = memoryFiles()
    const refusing: DashboardFilesPort = { ...files, put: () => Promise.reject(new Error('unreachable')) }
    const world = await worldOf(kind, refusing)
    await expect(world.call('images.upload', { name: '1.png', content: pictureOf(1) })).rejects.toThrow('unreachable')
    expect(await world.usage(DASHBOARD_LIMIT_IDS.STORAGE)).toBe(0)
    expect(await world.held('stored_files')).toEqual([])
    expect(await world.held('images')).toEqual([])
  })
})
