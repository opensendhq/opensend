import { describe, expect, test } from 'bun:test'
import { handledOnce } from '#api/lib/dashboard/event-once'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardPlatformOutcome } from '#api/types/types/dashboard-sets'

const NOW = Date.UTC(2026, 11, 23, 12)
const MINUTE = 60_000
const WORKSPACE = 'ws_demo'
const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(NOW)),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(NOW)),
}

const world = (kind: string) => {
  const store = STORES[kind]!()
  const clock = { now: NOW }
  const handled: string[] = []
  const told = (
    id: string,
    work: () => Promise<DashboardPlatformOutcome> = async () => 'accepted',
  ): Promise<DashboardPlatformOutcome> =>
    handledOnce({ store, workspaceId: WORKSPACE, id, type: 'email.routed', now: () => clock.now }, () => {
      handled.push(id)
      return work()
    })
  return { store, clock, handled, told }
}

describe.each(Object.keys(STORES))('an event of the platform on the %s store', (kind) => {
  test('is handled once, whatever came of it', async () => {
    const { handled, told } = world(kind)
    expect(await told('evt_1')).toBe('accepted')
    expect(await told('evt_1')).toBe('duplicate')
    expect(await told('evt_2', async () => 'ignored')).toBe('ignored')
    expect(await told('evt_2')).toBe('duplicate')
    expect(handled).toEqual(['evt_1', 'evt_2'])
  })

  test('is handled again after it failed', async () => {
    const { handled, told } = world(kind)
    const failed = async () => {
      throw new Error('the database is busy')
    }
    expect(await told('evt_1', failed)).toBe('unavailable')
    expect(await told('evt_1', async () => 'unavailable')).toBe('unavailable')
    expect(await told('evt_1')).toBe('accepted')
    expect(await told('evt_1')).toBe('duplicate')
    expect(handled).toHaveLength(3)
  })

  test('is not lost with a try that never ended, and is not handled beside one that still runs', async () => {
    const { clock, handled, told, store } = world(kind)
    const never = new Promise<DashboardPlatformOutcome>(() => {})
    void told('evt_1', () => never)
    while (handled.length === 0) await new Promise((resolve) => setTimeout(resolve, 1))
    clock.now += MINUTE
    expect(await told('evt_1')).toBe('unavailable')
    clock.now += 5 * MINUTE
    const both = await Promise.all([told('evt_1'), told('evt_1')])
    expect(both.toSorted()).toEqual(['accepted', expect.stringMatching(/^(?:duplicate|unavailable)$/)])
    expect(handled).toHaveLength(2)
    clock.now += 10 * MINUTE
    expect(await told('evt_1')).toBe('duplicate')
    expect(await store.get('platform_events', WORKSPACE, 'evt_1')).toMatchObject({ seen: 2, done: true })
  })

  test('that was marked before a mark said whether it ended is not handled again', async () => {
    const { handled, told, store } = world(kind)
    await store.put('platform_events', {
      id: 'evt_old',
      workspaceId: WORKSPACE,
      createdAt: NOW - 60 * MINUTE,
      updatedAt: NOW - 60 * MINUTE,
      type: 'email.routed',
      seen: 1,
    })
    expect(await told('evt_old')).toBe('duplicate')
    expect(handled).toEqual([])
  })
})
