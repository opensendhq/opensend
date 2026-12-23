import { describe, expect, test } from 'bun:test'
import { DASHBOARD_WEBHOOK_LEASE_MS } from '#api/constants/dashboard-webhooks'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { rowsInTurns } from '#api/lib/dashboard/row-text'
import { takeTurns } from '#api/lib/dashboard/turns'
import { deliverDueWebhooks, emitWebhookEvent } from '#api/lib/dashboard/webhook-delivery'
import { claimPlanOf, sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'

const NOW = Date.UTC(2026, 11, 23, 12)
const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(NOW)),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(NOW)),
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const world = (kind: string, answer: (url: string) => Promise<number> = async () => 200) => {
  const store = STORES[kind]!()
  const clock = { now: NOW }
  const posts: { url: string; id: string; type: string }[] = []
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async (url, body) => {
      const { id, type } = JSON.parse(body)
      posts.push({ url, id, type })
      return { status: await answer(url) }
    },
  }
  const hooked = async (workspaceId: string) => {
    const id = `wh_${workspaceId}`
    await store.put('webhooks', {
      id,
      workspaceId,
      createdAt: NOW,
      updatedAt: NOW,
      url: `https://${workspaceId.replace('_', '-')}.example/hook`,
      events: ['email.delivered'],
      status: 'enabled',
      secret: `whsec_${btoa('a secret of this endpoint')}`,
      lastDeliveryAt: null,
      lastStatus: null,
    })
    return id
  }
  const queued = (workspaceId: string, eventId: string) =>
    emitWebhookEvent(store, { ...ports, queuesWebhooks: true }, workspaceId, 'email.delivered', eventId, { eventId })
  const deliveries = async (workspaceId: string) =>
    (await store.list('webhook_deliveries', { workspaceId, limit: 1000, offset: 0, oldestFirst: true })).rows
  return { store, clock, ports, posts, hooked, queued, deliveries }
}

const due = (workspaceId: string, id: string, dueAt: number) =>
  ({ id, workspaceId, createdAt: dueAt, updatedAt: dueAt, dueAt }) as never

describe.each(Object.keys(STORES))('taking turns on the %s store', (kind) => {
  test('a workspace with a long queue does not keep the others waiting', async () => {
    const { store } = world(kind)
    await store.putMany('automation_runs', [
      ...Array.from({ length: 300 }, (_, index) => due('ws_flood', `flood_${index}`, 100 + index)),
      due('ws_b', 'b_first', 5_000),
      due('ws_b', 'b_second', 5_001),
      due('ws_c', 'c_first', 6_000),
      due('ws_d', 'd_later', 9_000),
    ])
    const first = await store.claimDue('automation_runs', 7_000, 90_000, 10)
    expect(first).toHaveLength(10)
    expect(first.slice(0, 3).map((row) => row.id).toSorted()).toEqual(['b_first', 'c_first', 'flood_0'])
    expect(first.filter((row) => row.workspaceId === 'ws_flood').map((row) => row.id)).toEqual(
      Array.from({ length: 7 }, (_, index) => `flood_${index}`),
    )
    expect(first.map((row) => row.id)).toContain('b_second')
    const second = await store.claimDue('automation_runs', 7_000, 90_000, 10)
    expect(second.map((row) => row.id)).toEqual(Array.from({ length: 10 }, (_, index) => `flood_${index + 7}`))
    expect((await store.get('automation_runs', 'ws_d', 'd_later'))?.dueAt).toBe(9_000)
  })

  test('nothing is handed out twice, however many ask at once', async () => {
    const { store } = world(kind)
    await store.putMany('automation_runs', Array.from({ length: 60 }, (_, index) => due(`ws_${index % 4}`, `run_${index}`, 10 + index)))
    const taken = await Promise.all(Array.from({ length: 8 }, () => store.claimDue('automation_runs', 1_000, 9_000, 10)))
    const ids = taken.flat().map((row) => row.id)
    expect(ids).toHaveLength(60)
    expect(new Set(ids).size).toBe(60)
  })

  test('a scheduled job queues its webhooks, and the job for them sends each one once and in order', async () => {
    const { hooked, queued, posts, deliveries, store, ports, clock } = world(kind)
    const id = await hooked('ws_demo')
    for (const event of ['evt_1', 'evt_2', 'evt_3']) {
      await queued('ws_demo', event)
      clock.now += 1
    }
    await queued('ws_demo', 'evt_2')
    expect(posts).toHaveLength(0)
    expect((await deliveries('ws_demo')).map((row) => [row.id, row.state, row.attempts])).toEqual([
      [`evt_1:${id}`, 'pending', 0],
      [`evt_2:${id}`, 'pending', 0],
      [`evt_3:${id}`, 'pending', 0],
    ])
    const [first = 0, second = 0] = await Promise.all([deliverDueWebhooks(store, ports), deliverDueWebhooks(store, ports)])
    expect(first + second).toBe(3)
    expect(posts.map((post) => post.id)).toEqual(['evt_1', 'evt_2', 'evt_3'])
    expect((await deliveries('ws_demo')).every((row) => row.state === 'delivered' && row.nextAttemptAt === null)).toBe(true)
    expect(await deliverDueWebhooks(store, ports)).toBe(0)
  })

  test('an endpoint gets one webhook at a time, also when it is slow', async () => {
    const going = { now: 0, most: 0 }
    const { hooked, queued, posts, store, ports, clock } = world(kind, async () => {
      going.now += 1
      going.most = Math.max(going.most, going.now)
      await pause(posts.length % 3)
      going.now -= 1
      return 200
    })
    await hooked('ws_demo')
    const events = Array.from({ length: 12 }, (_, index) => `evt_${index}`)
    for (const event of events) {
      await queued('ws_demo', event)
      clock.now += 1
    }
    expect(await deliverDueWebhooks(store, ports)).toBe(12)
    expect(going.most).toBe(1)
    expect(posts.map((post) => post.id)).toEqual(events)
  })

  test('an event told twice at the same moment is sent once', async () => {
    const { hooked, posts, store, ports } = world(kind)
    await hooked('ws_demo')
    await Promise.all(
      Array.from({ length: 5 }, () => emitWebhookEvent(store, ports, 'ws_demo', 'email.delivered', 'evt_once', {})),
    )
    expect(posts).toHaveLength(1)
  })

  test('a first try that never ended is tried again after its lease, and not before', async () => {
    const { hooked, store, ports, clock, posts, deliveries } = world(kind)
    await hooked('ws_demo')
    const lost = emitWebhookEvent(store, { ...ports, post: () => new Promise(() => {}) }, 'ws_demo', 'email.delivered', 'evt_lost', {})
    await Promise.race([lost, pause(20)])
    expect((await deliveries('ws_demo'))[0]).toMatchObject({ state: 'pending', attempts: 0 })
    expect(await deliverDueWebhooks(store, ports)).toBe(0)
    clock.now += DASHBOARD_WEBHOOK_LEASE_MS
    expect(await deliverDueWebhooks(store, ports)).toBe(1)
    expect(posts.map((post) => post.id)).toEqual(['evt_lost'])
  })

  test('endpoints that never answer do not hold up the webhooks of others', async () => {
    const started = performance.now()
    const slow = 80
    const { hooked, queued, posts, store, ports, deliveries } = world(kind, async (url) => {
      if (!url.includes('slow')) return 200
      await pause(slow)
      return 500
    })
    const timed: DashboardPorts = { ...ports, now: () => NOW + Math.round(performance.now() - started) }
    for (const name of ['ws_slow1', 'ws_slow2', 'ws_slow3']) await hooked(name)
    for (const name of ['ws_a', 'ws_b']) await hooked(name)
    for (let index = 0; index < 20; index += 1) {
      for (const name of ['ws_slow1', 'ws_slow2', 'ws_slow3']) await queued(name, `evt_${name}_${index}`)
    }
    for (let index = 0; index < 4; index += 1) {
      for (const name of ['ws_a', 'ws_b']) await queued(name, `evt_${name}_${index}`)
    }
    await deliverDueWebhooks(store, { ...timed, now: () => timed.now() + 1_000 })
    const lastOfOthers = posts.findLastIndex((post) => !post.url.includes('slow'))
    expect(posts.slice(0, lastOfOthers).filter((post) => post.url.includes('slow')).length).toBeLessThan(8)
    expect((await deliveries('ws_a')).every((row) => row.state === 'delivered')).toBe(true)
    expect((await deliveries('ws_slow1')).every((row) => row.attempts === 1)).toBe(true)
  })

  test('what there was no time for is handed back at once, in the place it had', async () => {
    const { hooked, queued, store, ports, clock, posts, deliveries } = world(kind, async () => {
      clock.now += 12_000
      return 200
    })
    await hooked('ws_demo')
    for (let index = 0; index < 30; index += 1) await queued('ws_demo', `evt_${index}`)
    const tried = await deliverDueWebhooks(store, ports)
    expect(tried).toBeLessThan(12)
    expect(posts).toHaveLength(tried)
    const left = (await deliveries('ws_demo')).filter((row) => row.state === 'pending')
    expect(left).toHaveLength(30 - tried)
    expect(clock.now).toBeGreaterThan(NOW)
    expect(left.every((row) => row.attempts === 0 && row.nextAttemptAt === NOW)).toBe(true)
    expect(await deliverDueWebhooks(store, ports)).toBeGreaterThan(0)
  })

  test('a webhook that was removed or switched off gets nothing that was still waiting', async () => {
    const { hooked, queued, store, ports, posts, deliveries } = world(kind)
    const id = await hooked('ws_demo')
    await queued('ws_demo', 'evt_off')
    await store.adjust('webhooks', 'ws_demo', id, { at: NOW, set: { status: 'disabled' } })
    await deliverDueWebhooks(store, ports)
    expect(posts).toHaveLength(0)
    expect((await deliveries('ws_demo'))[0]).toMatchObject({ state: 'failed', nextAttemptAt: null })
  })
})

describe('sharing the lanes', () => {
  const rows = (workspaceId: string, count: number) =>
    Array.from({ length: count }, (_, index) => ({ id: `${workspaceId}_${index}`, workspaceId, createdAt: index, updatedAt: index }))

  test('goes round the workspaces, oldest first in each', () => {
    expect(rowsInTurns([...rows('a', 3).toReversed(), ...rows('b', 1), ...rows('c', 2)]).map((row) => row.id)).toEqual(
      ['a_0', 'b_0', 'c_0', 'a_1', 'c_1', 'a_2'],
    )
    expect(rowsInTurns([])).toEqual([])
  })

  test('a row that fails stops neither its lane nor the others', async () => {
    const rows = Array.from({ length: 12 }, (_, index) => ({ id: `row_${index}`, workspaceId: `ws_${index % 3}`, createdAt: index, updatedAt: index }))
    const done: string[] = []
    const left = await takeTurns(rows, { lanes: 2, until: NOW + 1, now: () => NOW }, async ({ id }) => {
      if (id === 'row_1' || id === 'row_5') throw new Error(`no ${id} today`)
      done.push(id)
    })
    expect(left).toEqual([])
    expect(done.toSorted()).toEqual(rows.map((row) => row.id).filter((id) => id !== 'row_1' && id !== 'row_5').toSorted())
  })

  test('a workspace alone gets every lane, and one that costs a lot waits for the others', async () => {
    const clock = { now: 0 }
    const going = { now: 0, most: 0 }
    const order: string[] = []
    const alone = await takeTurns(rows('a', 10), { lanes: 4, until: 1, now: () => clock.now }, async (row) => {
      going.now += 1
      going.most = Math.max(going.most, going.now)
      await pause(1)
      order.push(row.id)
      going.now -= 1
    })
    expect(alone).toEqual([])
    expect(going.most).toBe(4)
    expect(order).toHaveLength(10)

    const seen: string[] = []
    await takeTurns([...rows('dear', 4), ...rows('cheap', 4)], { lanes: 1, until: 1_000_000, now: () => clock.now }, async (row) => {
      seen.push(row.id)
      if (row.workspaceId === 'dear') clock.now += 5_000
    })
    expect(seen).toEqual(['dear_0', 'cheap_0', 'cheap_1', 'cheap_2', 'cheap_3', 'dear_1', 'dear_2', 'dear_3'])
  })
})

describe('the migration that lets the schedule take turns', () => {
  test('finds what is due and what is retried through an index, never by reading the table', () => {
    const db = sqliteD1()
    expect(claimPlanOf(db, 'broadcasts')).toContain('dashboard_rows_due')
    expect(claimPlanOf(db, 'webhook_deliveries')).toContain('dashboard_rows_retry')
    for (const collection of ['broadcasts', 'webhook_deliveries']) {
      expect(claimPlanOf(db, collection as never)).not.toContain('SCAN dashboard_rows')
    }
  })
})
