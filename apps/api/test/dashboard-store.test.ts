import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DASHBOARD_DEMO_WORKSPACE_ID } from '#api/constants/dashboard'
import { DASHBOARD_BROADCAST_CHUNK } from '#api/constants/dashboard-broadcasts'
import { DASHBOARD_HOUSEKEEPING } from '#api/constants/dashboard-emails'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import type {
  DashboardAudienceRow,
  DashboardMemberRow,
  DashboardMetricDayRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'
import { claimPlanOf, sqliteD1 } from '#api/testing/sqlite-d1'

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}

const audience = (id: string, createdAt: number, extra: Partial<DashboardAudienceRow> = {}) =>
  ({
    id,
    workspaceId: 'ws_a',
    createdAt,
    updatedAt: createdAt,
    name: `Audience ${id}`,
    contacts: 10,
    subscribed: 8,
    unsubscribed: 2,
    ...extra,
  }) as DashboardAudienceRow

const day = (id: string): DashboardMetricDayRow => ({
  id,
  workspaceId: 'ws_a',
  createdAt: 1000,
  updatedAt: 1000,
  day: '2026-11-26',
  domain: 'mail.example.com',
  sent: 0,
  delivered: 0,
  opened: 0,
  clicked: 0,
  bounced: 0,
  complained: 0,
})

describe.each(Object.keys(STORES))('the %s store', (kind) => {
  const fresh = () => STORES[kind]!()

  test('holds a filter against the text of a field, and a number is no text', async () => {
    const store = fresh()
    await store.put('audiences', audience('aud_1', 1000, { name: '10' }))
    await store.put('audiences', audience('aud_2', 1001, { name: 'Ten' }))
    const found = (filters: Record<string, string>) =>
      store.list('audiences', { workspaceId: 'ws_a', filters, limit: 5, offset: 0 })
    expect((await found({ name: '10' })).rows.map((row) => row.id)).toEqual(['aud_1'])
    expect((await found({ contacts: '10' })).total).toBe(0)
    expect((await found({ missing: '' })).total).toBe(0)
  })

  test('removes every row of one workspace, in every collection, and leaves the others', async () => {
    const store = fresh()
    await store.put('audiences', audience('aud_1', 1000))
    await store.put('audiences', audience('aud_2', 1001))
    await store.put('audiences', audience('aud_1', 1002, { workspaceId: 'ws_b' }))
    await store.put('metric_days', day('day_1'))
    await store.put('metric_days', { ...day('day_1'), workspaceId: 'ws_b' })
    expect(await store.removeWorkspace('ws_a')).toBe(3)
    expect((await store.list('audiences', { workspaceId: 'ws_a', limit: 10, offset: 0 })).total).toBe(0)
    expect(await store.get('metric_days', 'ws_a', 'day_1')).toBeNull()
    expect((await store.list('audiences', { workspaceId: 'ws_b', limit: 10, offset: 0 })).total).toBe(1)
    expect(await store.get('metric_days', 'ws_b', 'day_1')).not.toBeNull()
    expect(await store.removeWorkspace('ws_a')).toBe(0)
  })

  test('keeps a row, hands back a copy, and replaces it in place', async () => {
    const store = fresh()
    const saved = await store.put('audiences', audience('a1', 100))
    expect(saved.name).toBe('Audience a1')
    saved.name = 'changed outside'
    expect((await store.get('audiences', 'ws_a', 'a1'))?.name).toBe('Audience a1')
    await store.put('audiences', audience('a1', 100, { name: 'Renamed' }))
    const listed = await store.list('audiences', { workspaceId: 'ws_a', limit: 10, offset: 0 })
    expect(listed.total).toBe(1)
    expect(listed.rows[0]?.name).toBe('Renamed')
    expect(await store.get('audiences', 'ws_b', 'a1')).toBeNull()
  })

  test('lists newest first, breaks ties by arrival, pages and reverses', async () => {
    const store = fresh()
    await store.put('audiences', audience('old', 100))
    await store.put('audiences', audience('tie-first', 200))
    await store.put('audiences', audience('tie-second', 200))
    await store.put('audiences', audience('new', 300))
    await store.put('audiences', audience('other', 400, { workspaceId: 'ws_b' }))
    const all = await store.list('audiences', { workspaceId: 'ws_a', limit: 10, offset: 0 })
    expect(all.rows.map((row) => row.id)).toEqual(['new', 'tie-second', 'tie-first', 'old'])
    const page = await store.list('audiences', { workspaceId: 'ws_a', limit: 2, offset: 1 })
    expect(page.rows.map((row) => row.id)).toEqual(['tie-second', 'tie-first'])
    expect(page.total).toBe(4)
    const reversed = await store.list('audiences', {
      workspaceId: 'ws_a',
      limit: 10,
      offset: 0,
      oldestFirst: true,
    })
    expect(reversed.rows.map((row) => row.id)).toEqual(['old', 'tie-first', 'tie-second', 'new'])
    await store.put('audiences', audience('tie-first', 200, { name: 'Edited' }))
    const after = await store.list('audiences', { workspaceId: 'ws_a', limit: 10, offset: 0 })
    expect(after.rows.map((row) => row.id)).toEqual(['new', 'tie-second', 'tie-first', 'old'])
    const everything = await store.list('audiences', {
      workspaceId: 'ws_a',
      limit: Number.MAX_SAFE_INTEGER,
      offset: 0,
    })
    expect(everything.rows).toHaveLength(4)
  })

  test('reads on from a row, in both directions and both orders, and counts without the cursor', async () => {
    const store = fresh()
    await store.put('audiences', audience('old', 100))
    await store.put('audiences', audience('tie-first', 200))
    await store.put('audiences', audience('tie-second', 200))
    await store.put('audiences', audience('new', 300))
    await store.put('audiences', audience('tie-first', 200, { workspaceId: 'ws_b' }))
    const ids = async (query: object) => {
      const page = await store.list('audiences', { workspaceId: 'ws_a', limit: 10, offset: 0, ...query })
      return { ids: page.rows.map((row) => row.id), total: page.total }
    }
    expect(await ids({ after: 'new' })).toEqual({ ids: ['tie-second', 'tie-first', 'old'], total: 4 })
    expect(await ids({ after: 'tie-second' })).toEqual({ ids: ['tie-first', 'old'], total: 4 })
    expect(await ids({ after: 'tie-second', limit: 1 })).toEqual({ ids: ['tie-first'], total: 4 })
    expect(await ids({ after: 'old' })).toEqual({ ids: [], total: 4 })
    expect(await ids({ before: 'old' })).toEqual({ ids: ['new', 'tie-second', 'tie-first'], total: 4 })
    expect(await ids({ before: 'old', limit: 2 })).toEqual({ ids: ['tie-second', 'tie-first'], total: 4 })
    expect(await ids({ before: 'tie-first', limit: 1 })).toEqual({ ids: ['tie-second'], total: 4 })
    expect(await ids({ before: 'new' })).toEqual({ ids: [], total: 4 })
    expect(await ids({ after: 'tie-first', oldestFirst: true })).toEqual({ ids: ['tie-second', 'new'], total: 4 })
    expect(await ids({ before: 'tie-second', oldestFirst: true })).toEqual({ ids: ['old', 'tie-first'], total: 4 })
    expect(await ids({ before: 'new', oldestFirst: true, limit: 1 })).toEqual({ ids: ['tie-second'], total: 4 })
    expect(await ids({ after: 'gone' })).toEqual({ ids: [], total: 4 })
    expect(await ids({ before: 'gone' })).toEqual({ ids: [], total: 4 })
    expect(await ids({ after: 'new', search: 'tie' })).toEqual({ ids: ['tie-second', 'tie-first'], total: 2 })
  })

  test('adds many rows at once, leaves the ones that are there alone, and says which were new', async () => {
    const store = fresh()
    await store.put('audiences', audience('aud_3', 100, { name: 'Kept' }))
    const rows = Array.from({ length: 40 }, (_, index) => audience(`aud_${index}`, 200 + index))
    const first = await store.insertMany('audiences', rows)
    expect(first).toHaveLength(39)
    expect(first).not.toContain('aud_3')
    expect((await store.get('audiences', 'ws_a', 'aud_3'))?.name).toBe('Kept')
    expect((await store.get('audiences', 'ws_a', 'aud_39'))?.name).toBe('Audience aud_39')
    expect(await store.insertMany('audiences', rows)).toEqual([])
    expect(await store.insertMany('audiences', [])).toEqual([])
    const other = await store.insertMany('audiences', [audience('aud_3', 300, { workspaceId: 'ws_b' })])
    expect(other).toEqual(['aud_3'])
    expect((await store.list('audiences', { workspaceId: 'ws_a', limit: 100, offset: 0 })).total).toBe(40)
  })

  test('says which of many values are held in a field, in one workspace', async () => {
    const store = fresh()
    const names = Array.from({ length: 120 }, (_, index) => `Name ${index}`)
    await store.putMany(
      'audiences',
      names.slice(0, 100).map((name, index) => audience(`aud_${index}`, 100 + index, { name })),
    )
    await store.put('audiences', audience('aud_b', 100, { name: 'Name 110', workspaceId: 'ws_b' }))
    await store.put('audiences', audience('aud_twin', 100, { name: 'Name 5' }))
    const found = await store.held('audiences', 'ws_a', 'name', [...names, "It's"])
    expect(found.sort()).toEqual(names.slice(0, 100).sort())
    expect(await store.held('audiences', 'ws_b', 'name', names)).toEqual(['Name 110'])
    expect(await store.held('audiences', 'ws_a', 'name', [])).toEqual([])
  })

  test('reads many rows by id at once, in one workspace, and leaves out the ones that are gone', async () => {
    const store = fresh()
    await store.putMany(
      'audiences',
      Array.from({ length: 200 }, (_, index) => audience(`aud_${index}`, 100 + index)),
    )
    await store.put('audiences', audience('aud_7', 100, { workspaceId: 'ws_b', name: 'Elsewhere' }))
    const wanted = [...Array.from({ length: 200 }, (_, index) => `aud_${index}`), 'aud_gone', 'aud_7']
    const found = await store.getMany('audiences', 'ws_a', wanted)
    expect(found).toHaveLength(200)
    expect(found.map((row) => row.id).sort()).toEqual(wanted.slice(0, 200).sort())
    expect(found.every((row) => row.workspaceId === 'ws_a')).toBe(true)
    expect((await store.getMany('audiences', 'ws_b', ['aud_7', 'aud_8'])).map((row) => row.name)).toEqual([
      'Elsewhere',
    ])
    expect(await store.getMany('audiences', 'ws_a', [])).toEqual([])
  })

  test('filters by a field, by a window and by search text taken literally', async () => {
    const store = fresh()
    await store.put('audiences', audience('a', 100, { name: 'Newsletter' }))
    await store.put('audiences', audience('b', 200, { name: 'Product 100% updates' }))
    await store.put('audiences', audience('c', 300, { name: 'Beta_testers' }))
    const query = { workspaceId: 'ws_a', limit: 10, offset: 0 }
    const named = await store.list('audiences', { ...query, filters: { name: 'Newsletter' } })
    expect(named.rows.map((row) => row.id)).toEqual(['a'])
    const none = await store.list('audiences', { ...query, filters: { name: 'newsletter' } })
    expect(none.total).toBe(0)
    const searched = await store.list('audiences', { ...query, search: '  NEWS ' })
    expect(searched.rows.map((row) => row.id)).toEqual(['a'])
    expect((await store.list('audiences', { ...query, search: '100%' })).total).toBe(1)
    expect((await store.list('audiences', { ...query, search: '%' })).total).toBe(1)
    expect((await store.list('audiences', { ...query, search: 'a_t' })).total).toBe(1)
    expect((await store.list('audiences', { ...query, search: 'x_t' })).total).toBe(0)
    const windowed = await store.list('audiences', { ...query, since: 150, until: 250 })
    expect(windowed.rows.map((row) => row.id)).toEqual(['b'])
    const both = await store.list('audiences', {
      ...query,
      since: 150,
      search: 'beta',
      filters: { name: 'Beta_testers' },
    })
    expect(both.rows.map((row) => row.id)).toEqual(['c'])
  })

  test('finds a renamed row by its new name and no longer by the old one', async () => {
    const store = fresh()
    const joined = (id: string, name: string) =>
      store.put('members', {
        id,
        workspaceId: 'ws_a',
        createdAt: 100,
        updatedAt: 100,
        name,
        email: `${name.split(' ')[0]!.toLowerCase()}@example.com`,
        role: 'member',
        status: 'active',
        invitedAt: 0,
      } as unknown as DashboardMemberRow)
    await joined('m', 'Ada Lovelace')
    await joined('n', 'Grace Hopper')
    const found = async (search: string) =>
      (await store.list('members', { workspaceId: 'ws_a', limit: 10, offset: 0, search })).rows.map((row) => row.id)
    await store.amend('members', 'ws_a', 'm', { at: 300, set: { name: 'Ägir King' } })
    expect([await found('lovelace'), await found('ägir'), await found('ada@')]).toEqual([[], ['m'], ['m']])
    await Promise.all([
      store.amend('members', 'ws_a', 'm', { at: 400, set: { name: 'Byron' } }),
      store.amend('members', 'ws_a', 'm', { at: 400, set: { email: 'byron@example.com' } }),
      store.amend('members', 'ws_a', 'm', { at: 400, set: { role: 'admin' } }),
    ])
    expect([await found('ägir'), await found('ada@'), await found('byron'), await found('grace')]).toEqual([[], [], ['m'], ['n']])
  })

  test('finds a row by one field in any workspace, and removes rows', async () => {
    const store = fresh()
    await store.put('audiences', audience('a', 100, { name: 'Only here' }))
    await store.put('audiences', audience('b', 100, { workspaceId: 'ws_b', name: 'Over there' }))
    expect((await store.find('audiences', 'name', 'Over there'))?.workspaceId).toBe('ws_b')
    expect(await store.find('audiences', 'name', 'Nowhere')).toBeNull()
    expect(await store.remove('audiences', 'ws_a', 'a')).toBe(true)
    expect(await store.remove('audiences', 'ws_a', 'a')).toBe(false)
    expect(await store.get('audiences', 'ws_a', 'a')).toBeNull()
    expect((await store.find('audiences', 'name', 'Over there'))?.id).toBe('b')
  })

  test('finds every row with one field value across workspaces, oldest first', async () => {
    const store = fresh()
    await store.put('audiences', audience('b', 200, { name: 'Shared' }))
    await store.put('audiences', audience('a', 100, { workspaceId: 'ws_b', name: 'Shared' }))
    await store.put('audiences', audience('c', 300, { name: 'Other' }))
    const found = await store.findMany('audiences', 'name', 'Shared')
    expect(found.map((row) => [row.workspaceId, row.id])).toEqual([
      ['ws_b', 'a'],
      ['ws_a', 'b'],
    ])
    expect(await store.findMany('audiences', 'name', 'Nobody')).toEqual([])
    found[0]!.name = 'changed outside'
    expect((await store.findMany('audiences', 'name', 'Shared'))[0]?.name).toBe('Shared')
  })

  test('adds to counters without losing any of many at once', async () => {
    const store = fresh()
    await Promise.all(
      Array.from({ length: 40 }, () =>
        store.adjust('metric_days', 'ws_a', 'd1', { at: 2000, add: { sent: 2, delivered: 1 } }, day('d1')),
      ),
    )
    const row = await store.get('metric_days', 'ws_a', 'd1')
    expect(row?.sent).toBe(80)
    expect(row?.delivered).toBe(40)
    expect(row?.opened).toBe(0)
    expect(row?.updatedAt).toBe(2000 + 39)
    expect(row?.createdAt).toBe(1000)
    expect(row?.domain).toBe('mail.example.com')
    const listed = await store.list('metric_days', { workspaceId: 'ws_a', limit: 10, offset: 0 })
    expect(listed.total).toBe(1)
  })

  test('moves the time of a row on with every small change, so two in one moment are told apart', async () => {
    const store = fresh()
    const at = async () => (await store.get('audiences', 'ws_a', 'a'))?.updatedAt
    await store.put('audiences', audience('a', 100))
    await store.adjust('audiences', 'ws_a', 'a', { at: 100, add: { contacts: 1 } })
    expect(await at()).toBe(101)
    expect((await store.amend('audiences', 'ws_a', 'a', { at: 40, set: { name: 'Began earlier' } }))?.updatedAt).toBe(102)
    await store.adjustMany('audiences', 'ws_a', { a: { at: 102, add: { contacts: 1 } } })
    expect(await at()).toBe(103)
    await store.adjust('audiences', 'ws_a', 'a', { at: 900, add: { contacts: 1 } }, audience('a', 5))
    expect(await at()).toBe(900)
    await store.adjust('audiences', 'ws_a', 'b', { at: 900, add: { contacts: 1 } }, audience('b', 900))
    expect((await store.get('audiences', 'ws_a', 'b'))?.updatedAt).toBe(900)
    expect(await store.replace('audiences', audience('a', 100), { updatedAt: 100 })).toBeNull()
    expect(await store.get('audiences', 'ws_a', 'a')).toMatchObject({ name: 'Began earlier', contacts: 13 })
  })

  test('changes only a row that is still there, so a removed row stays removed', async () => {
    const store = fresh()
    expect(await store.adjust('audiences', 'ws_a', 'gone', { at: 5, add: { contacts: 1 } })).toBe(false)
    expect(await store.get('audiences', 'ws_a', 'gone')).toBeNull()
    await store.put('audiences', audience('a', 100))
    await store.remove('audiences', 'ws_a', 'a')
    expect(await store.adjust('audiences', 'ws_a', 'a', { at: 6, set: { name: 'Back' } })).toBe(false)
    expect(await store.get('audiences', 'ws_a', 'a')).toBeNull()
  })

  test('changes many rows in one go, and each only while its own condition holds', async () => {
    const store = fresh()
    await store.putMany('audiences', [
      audience('free', 100, { contacts: 1 }),
      audience('taken', 100, { name: 'Taken by another', contacts: 1 }),
      audience('full', 100, { contacts: 5 }),
      audience('low', 100, { contacts: 1 }),
      audience('free', 100, { workspaceId: 'ws_b' }),
    ])
    const there = await store.adjustMany('audiences', 'ws_a', {
      free: { at: 200, set: { name: 'Handed back' }, when: { name: 'Audience free' } },
      taken: { at: 200, set: { name: 'Handed back' }, when: { name: 'Audience taken' } },
      full: { at: 200, add: { contacts: 1 }, within: { contacts: 5 } },
      low: { at: 200, add: { contacts: -4 }, floor: { contacts: 0 } },
      gone: { at: 200, set: { name: 'Handed back' } },
    })
    expect(there.toSorted()).toEqual(['free', 'low'])
    const now = async (id: string) => {
      const row = await store.get('audiences', 'ws_a', id)
      return row && [row.name, row.contacts, row.updatedAt]
    }
    expect(await now('free')).toEqual(['Handed back', 1, 200])
    expect(await now('taken')).toEqual(['Taken by another', 1, 100])
    expect(await now('full')).toEqual(['Audience full', 5, 100])
    expect(await now('low')).toEqual(['Audience low', 0, 200])
    expect(await now('gone')).toBeNull()
    expect((await store.get('audiences', 'ws_b', 'free'))?.name).toBe('Audience free')
  })

  test('removes many rows in one go, of one workspace, and says which were there', async () => {
    const store = fresh()
    const ids = Array.from({ length: 230 }, (_, index) => `aud_${index}`)
    await store.putMany(
      'audiences',
      ids.map((id, index) => audience(id, index)),
    )
    await store.put('audiences', audience('kept', 900))
    await store.put('audiences', audience('aud_1', 900, { workspaceId: 'ws_b' }))
    const removed = await store.removeMany('audiences', 'ws_a', [...ids, 'aud_1', 'gone'])
    expect(removed.toSorted()).toEqual(ids.toSorted())
    expect(await store.removeMany('audiences', 'ws_a', ids)).toEqual([])
    expect(await store.removeMany('audiences', 'ws_a', [])).toEqual([])
    const left = await store.list('audiences', { workspaceId: 'ws_a', limit: 10, offset: 0 })
    expect(left.rows.map((row) => row.id)).toEqual(['kept'])
    expect(await store.get('audiences', 'ws_b', 'aud_1')).not.toBeNull()
  })

  test('reads the rows of a page without counting, in the same order as the list', async () => {
    const store = fresh()
    await store.putMany(
      'audiences',
      Array.from({ length: 12 }, (_, index) => audience(`a${index}`, index % 4)),
    )
    await store.put('audiences', audience('other', 2, { workspaceId: 'ws_b' }))
    for (const query of [
      { limit: 5, offset: 0 },
      { limit: 5, offset: 3 },
      { limit: 50, offset: 0, oldestFirst: true },
      { limit: 3, offset: 0, after: 'a6' },
      { limit: 3, offset: 0, before: 'a6' },
      { limit: 50, offset: 0, search: 'a1' },
      { limit: 50, offset: 0, filters: { name: 'Audience a3' } },
      { limit: 50, offset: 0, since: 1, until: 2 },
    ]) {
      const asked = { workspaceId: 'ws_a', ...query }
      expect(await store.rows('audiences', asked)).toEqual((await store.list('audiences', asked)).rows)
    }
  })

  test('answers a workspace it has just read or written as it stands after every kind of write', async () => {
    const store = fresh()
    const { workspace } = demoSeed(Date.UTC(2026, 10, 26, 12))
    const { id } = workspace
    const name = async () => [
      (await store.recent('workspaces', id, id))?.name,
      (await store.get('workspaces', id, id))?.name,
    ]
    expect(await name()).toEqual([undefined, undefined])
    await store.put('workspaces', { ...workspace, name: 'Put' })
    expect(await name()).toEqual(['Put', 'Put'])
    const at = workspace.updatedAt + 1
    await store.amend('workspaces', id, id, { at, set: { name: 'Amended' } })
    expect(await name()).toEqual(['Amended', 'Amended'])
    await store.adjust('workspaces', id, id, { at, set: { name: 'Adjusted' } })
    expect(await name()).toEqual(['Adjusted', 'Adjusted'])
    await store.adjustMany('workspaces', id, { [id]: { at, set: { name: 'Adjusted together' } } })
    expect(await name()).toEqual(['Adjusted together', 'Adjusted together'])
    const held = (await store.get('workspaces', id, id))!
    await store.replace('workspaces', { ...held, name: 'Replaced' })
    expect(await name()).toEqual(['Replaced', 'Replaced'])
    const copy = (await store.recent('workspaces', id, id))!
    copy.name = 'Changed outside'
    expect(await name()).toEqual(['Replaced', 'Replaced'])
    await store.removeWorkspace(id)
    expect(await name()).toEqual([undefined, undefined])
  })

  test('sets fields with their own types and makes the path it needs', async () => {
    const store = fresh()
    const seed = demoSeed(Date.UTC(2026, 10, 26, 12))
    await store.put('workspaces', seed.workspace)
    const id = DASHBOARD_DEMO_WORKSPACE_ID
    const before = (await store.get('workspaces', id, id))?.usage.transactional ?? 0
    expect(
      await store.adjust('workspaces', id, id, {
        at: seed.workspace.updatedAt + 9,
        add: { 'usage.transactional': 3, 'usage.brand_new': 2 },
        set: { name: 'It\'s "quoted"', 'unsubscribePage.askReason': false, 'plan.note': null },
      }),
    ).toBe(true)
    const row = (await store.get('workspaces', id, id)) as any
    expect(row.usage.transactional).toBe(before + 3)
    expect(row.usage.brand_new).toBe(2)
    expect(row.name).toBe('It\'s "quoted"')
    expect(row.unsubscribePage.askReason).toBe(false)
    expect(row.unsubscribePage.title).toBe(seed.workspace.unsubscribePage.title)
    expect(row.plan.note).toBeNull()
    expect(row.plan.name).toBe(seed.workspace.plan.name)
    expect(row.updatedAt).toBe(seed.workspace.updatedAt + 9)
  })

  test('removes old rows of the collections that are safe to forget, and of no other', async () => {
    const store = STORES[kind]!()
    const throttle = (id: string, createdAt: number) => ({ id, workspaceId: 'global', createdAt, updatedAt: createdAt, count: 1 })
    await store.putMany('throttles', [throttle('old_a', 10), throttle('old_b', 20), throttle('old_c', 30), throttle('new', 500)])
    await store.put('audiences', audience('aud_old', 10))
    expect(await store.removeBefore('throttles', 100, 2)).toBe(2)
    expect(await store.removeBefore('throttles', 100, 10)).toBe(1)
    expect(await store.removeBefore('throttles', 100, 10)).toBe(0)
    expect(await store.get('throttles', 'global', 'new')).not.toBeNull()
    expect(await store.removeBefore('audiences', 100, 10)).toBe(0)
    expect(await store.get('audiences', 'ws_a', 'aud_old')).not.toBeNull()
  })

  test('keeps every log however old it is: a webhook delivery and a received event are never removed by age', async () => {
    const store = STORES[kind]!()
    await store.put('webhook_deliveries', {
      id: 'evt_old:wh_1',
      workspaceId: 'ws_a',
      createdAt: 10,
      updatedAt: 10,
      webhookId: 'wh_1',
      eventId: 'evt_old',
      type: 'email.delivered',
      body: '{}',
      state: 'delivered',
      attempts: 1,
      status: 200,
      error: '',
      nextAttemptAt: null,
      lastAttemptAt: 10,
    })
    await store.put('event_logs', {
      id: 'rcp_old',
      workspaceId: 'ws_a',
      createdAt: 10,
      updatedAt: 10,
      eventId: 'evt_old',
      name: 'order.paid',
      email: 'ada@example.com',
      contactId: null,
      data: {},
      started: 0,
      resumed: 0,
      exited: 0,
    })
    expect(await store.removeBefore('webhook_deliveries', 100, 10)).toBe(0)
    expect(await store.removeBefore('event_logs', 100, 10)).toBe(0)
    expect(await store.get('webhook_deliveries', 'ws_a', 'evt_old:wh_1')).not.toBeNull()
    expect(await store.get('event_logs', 'ws_a', 'rcp_old')).not.toBeNull()
    expect(DASHBOARD_HOUSEKEEPING.map((rule) => rule.collection).toSorted()).toEqual([
      'idempotency',
      'notices',
      'platform_events',
      'system_mail_events',
      'system_mails',
      'throttles',
      'usage_reports',
      'visits',
      'workspace_orders',
    ])
  })

  test('adds a row only when nothing has its id yet', async () => {
    const store = fresh()
    expect(await store.insert('audiences', audience('a', 100, { name: 'First' }))).toBe(true)
    expect(await store.insert('audiences', audience('a', 200, { name: 'Second' }))).toBe(false)
    expect((await store.get('audiences', 'ws_a', 'a'))?.name).toBe('First')
    expect(await store.insert('audiences', audience('a', 100, { workspaceId: 'ws_b' }))).toBe(true)
    const racing = await Promise.all(
      Array.from({ length: 20 }, () => store.insert('audiences', audience('raced', 300))),
    )
    expect(racing.filter(Boolean)).toHaveLength(1)
  })

  test('hands out what is due once, earliest first, and holds it until the lease ends', async () => {
    const store = fresh()
    const waiting = (id: string, dueAt: number | null, workspaceId = 'ws_a') =>
      ({ id, workspaceId, createdAt: 1, updatedAt: 1, dueAt }) as any
    await store.putMany('automation_runs', [
      waiting('late', 300),
      waiting('early', 100),
      waiting('never', null),
      waiting('future', 900),
      waiting('other', 200, 'ws_b'),
    ])
    await store.put('audiences', { ...audience('aud_due', 1), dueAt: 50 } as any)
    const first = await store.claimDue('automation_runs', 500, 1500, 2)
    expect(first.map((row) => row.id).sort()).toEqual(['early', 'other'])
    expect(first.every((row) => row.dueAt === 1500)).toBe(true)
    const second = await store.claimDue('automation_runs', 500, 1500, 10)
    expect(second.map((row) => row.id)).toEqual(['late'])
    expect(await store.claimDue('automation_runs', 500, 1500, 10)).toEqual([])
    expect((await store.claimDue('automation_runs', 1600, 2600, 10)).map((row) => row.id).sort()).toEqual([
      'early',
      'future',
      'late',
      'other',
    ])
    expect((await store.get('automation_runs', 'ws_a', 'never'))?.dueAt).toBeNull()
    expect(await store.claimDue('audiences', 500, 1500, 10)).toEqual([])
    expect(((await store.get('audiences', 'ws_a', 'aud_due')) as any).dueAt).toBe(50)
  })

  test('takes many rows at once', async () => {
    const store = fresh()
    await store.putMany(
      'audiences',
      Array.from({ length: 95 }, (_, index) => audience(`a${index}`, index)),
    )
    const listed = await store.list('audiences', { workspaceId: 'ws_a', limit: 3, offset: 0 })
    expect(listed.total).toBe(95)
    expect(listed.rows.map((row) => row.id)).toEqual(['a94', 'a93', 'a92'])
  })
})

describe('the d1 store alone', () => {
  test('pages and counts every list that grows along an index of its own', async () => {
    const db = sqliteD1()
    const asked: string[] = []
    const store = d1DashboardStore({
      ...db,
      prepare: (sql) => {
        const statement = db.prepare(sql)
        return {
          ...statement,
          bind: (...values) => {
            const steps = db.raw.query(`EXPLAIN QUERY PLAN ${sql}`).all(...(values as string[])) as { detail: string }[]
            asked.push(steps.map((step) => step.detail).join(' | '))
            return statement.bind(...values)
          },
        }
      },
    })
    const lists: [DashboardCollection, Record<string, string>, string][] = [
      ['emails', { status: 'bounced' }, 'dashboard_rows_sends_status'],
      ['emails', { status: 'bounced', mode: 'live' }, 'dashboard_rows_sends_status'],
      ['contacts', { status: 'unsubscribed' }, 'dashboard_rows_people_status'],
      ['memberships', { audienceId: 'aud_1' }, 'dashboard_rows_members'],
      ['memberships', { audienceId: 'aud_1', status: 'subscribed' }, 'dashboard_rows_members'],
      ['webhook_deliveries', { webhookId: 'wh_1' }, 'dashboard_rows_webhook'],
      ['automation_runs', { automationId: 'auto_1', status: 'failed' }, 'dashboard_rows_runs'],
      ['event_logs', { name: 'order.paid', email: 'ada@example.com' }, 'dashboard_rows_heard'],
      ['logs', { outcome: 'failed' }, 'dashboard_rows_log_outcome'],
    ]
    for (const [collection, filters, index] of lists) {
      asked.length = 0
      await store.list(collection, { workspaceId: 'ws_a', filters, limit: 10, offset: 0 })
      expect(asked).toHaveLength(2)
      for (const plan of asked) {
        expect(plan).toContain(`${index} (collection=? AND workspace_id=? AND <expr>=?)`)
        expect(plan).not.toContain('TEMP B-TREE')
      }
    }
    for (const collection of ['contacts', 'memberships'] as const) {
      asked.length = 0
      await store.walk(collection, { workspaceId: 'ws_a', prefix: 'a', after: null, filters: { status: 'subscribed', audienceId: 'aud_1' }, limit: 5 })
      expect(asked).toHaveLength(1)
      expect(asked[0]).toContain('dashboard_rows_key')
      expect(asked[0]).not.toContain('TEMP B-TREE')
    }
  })

  test('refuses a field name that is not a plain name', async () => {
    const store = d1DashboardStore(sqliteD1())
    const query = { workspaceId: 'ws_a', limit: 10, offset: 0 }
    await expect(
      store.list('audiences', { ...query, filters: { "name') OR 1=1 --": 'x' } }),
    ).rejects.toThrow('cannot be used in a query')
    await expect(store.find('audiences', 'name"; DROP TABLE dashboard_rows; --', 'x')).rejects.toThrow()
    await expect(store.findMany('audiences', "name') OR 1=1 --", 'x')).rejects.toThrow()
    await expect(
      store.adjust('audiences', 'ws_a', 'a', { at: 1, add: { "x', 1) --": 1 } }),
    ).rejects.toThrow()
  })

  test('keeps the column with the time of a row equal to the time the row carries', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const apart = 'SELECT COUNT(*) AS total FROM dashboard_rows WHERE updated_at IS NOT json_extract(data, \'$.updatedAt\')'
    await store.put('audiences', audience('a', 100))
    await store.adjust('audiences', 'ws_a', 'a', { at: 100, add: { contacts: 1 } })
    await store.amend('audiences', 'ws_a', 'a', { at: 7, set: { name: 'Again' } })
    await store.adjust('audiences', 'ws_a', 'a', { at: 101, add: { contacts: 1 } }, audience('a', 5))
    await store.adjust('audiences', 'ws_a', 'b', { at: 101, add: { contacts: 1 } }, audience('b', 5))
    expect((await db.prepare(apart).all<{ total: number }>()).results).toEqual([{ total: 0 }])
  })

  test('seeds an empty database once and keeps what was changed afterwards', async () => {
    const db = sqliteD1()
    const first = d1DashboardStore(db, () => demoSeed(Date.now()))
    const id = DASHBOARD_DEMO_WORKSPACE_ID
    const domains = await first.list('domains', { workspaceId: id, limit: 50, offset: 0 })
    expect(domains.total).toBe(3)
    const workspace = await first.get('workspaces', id, id)
    await first.put('workspaces', { ...workspace!, name: 'Kept name' })
    await first.remove('domains', id, domains.rows[0]!.id)
    const second = d1DashboardStore(db, () => demoSeed(Date.now()))
    expect((await second.get('workspaces', id, id))?.name).toBe('Kept name')
    expect((await second.list('domains', { workspaceId: id, limit: 50, offset: 0 })).total).toBe(2)
    const unseeded = d1DashboardStore(sqliteD1())
    expect(await unseeded.get('workspaces', id, id)).toBeNull()
  })

  test('tries the seed again after a failure instead of staying broken', async () => {
    const db = sqliteD1()
    db.raw.exec('ALTER TABLE dashboard_rows RENAME TO parked')
    const store = d1DashboardStore(db, () => demoSeed(Date.now()))
    const id = DASHBOARD_DEMO_WORKSPACE_ID
    await expect(store.get('workspaces', id, id)).rejects.toThrow()
    db.raw.exec('ALTER TABLE parked RENAME TO dashboard_rows')
    expect((await store.get('workspaces', id, id))?.id).toBe(id)
  })

  test('turns the automations that were saved before they could run into drafts of the new shape', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    const older = {
      id: 'auto_old',
      workspaceId: 'ws_a',
      createdAt: 1,
      updatedAt: 1,
      name: 'Weekly Digest',
      status: 'active',
      trigger: 'schedule',
      description: 'Every Monday',
      inFlow: 3,
      runs: 9,
      completed: 6,
      lastRunAt: 5,
      steps: [],
      flow: { branch: '', main: [{ id: 'a-b', kind: 'email' }], yes: [], no: [] },
    }
    insert.run('automations', 'ws_a', 'auto_old', 1, 1, 'weekly digest schedule', JSON.stringify(older))
    insert.run('contacts', 'ws_a', 'con_old', 1, 1, '', JSON.stringify({ id: 'con_old', workspaceId: 'ws_a', email: 'a@b.test' }))
    insert.run('emails', 'ws_a', 'em_old', 1, 1, '', JSON.stringify({ id: 'em_old', workspaceId: 'ws_a' }))
    const migration = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0011_automations.sql'),
      'utf8',
    )
    db.raw.exec(migration)
    db.raw.exec(migration)
    const row = (await store.get('automations', 'ws_a', 'auto_old')) as any
    expect(row).toMatchObject({
      name: 'Weekly Digest',
      status: 'draft',
      trigger: { kind: 'schedule' },
      settings: { timezone: 'UTC', reentry: 'after_exit', window: null, exitOn: [], respectUnsubscribes: true },
      stepCount: 0,
      version: 0,
      changed: false,
      live: null,
      pausedReason: null,
    })
    expect('flow' in row || 'inFlow' in row || 'steps' in row).toBe(false)
    const found = await store.list('automations', { workspaceId: 'ws_a', search: 'every monday', limit: 5, offset: 0 })
    expect(found.total).toBe(1)
    expect(((await store.get('contacts', 'ws_a', 'con_old')) as any).properties).toEqual({})
    expect(((await store.get('emails', 'ws_a', 'em_old')) as any).automation).toBeNull()
  })

  test('gives a template that is already published its first version, and counts the publishes of every template', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    const body = { subject: 'Hello', html: '<p>Hi {{NAME}}</p>', text: null, from: 'Acme <a@b.test>', replyTo: '', defaults: { NAME: 'there' } }
    const shared = { workspaceId: 'ws_a', layout: 'start' }
    const live = { ...shared, id: 'tmpl_live', createdAt: 1, updatedAt: 9, name: 'Live', alias: 'live', status: 'published', ...body, subject: 'Edited since', published: { ...body, at: 5 } }
    const draft = { ...shared, id: 'tmpl_draft', createdAt: 2, updatedAt: 2, name: 'Draft', alias: 'draft', status: 'draft', ...body, published: null }
    const twice = { ...shared, id: 'tmpl_twice', createdAt: 3, updatedAt: 8, name: 'Twice', alias: 'twice', status: 'published', ...body, published: { ...body, at: 8 }, version: 2 }
    insert.run('templates', 'ws_a', 'tmpl_live', 1, 9, 'live', JSON.stringify(live))
    insert.run('templates', 'ws_a', 'tmpl_draft', 2, 2, 'draft', JSON.stringify(draft))
    insert.run('templates', 'ws_a', 'tmpl_twice', 3, 8, 'twice', JSON.stringify(twice))
    const migration = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0014_template_versions.sql'),
      'utf8',
    )
    db.raw.exec(migration)
    db.raw.exec(migration)
    expect((await store.get('templates', 'ws_a', 'tmpl_live'))?.version).toBe(1)
    expect((await store.get('templates', 'ws_a', 'tmpl_draft'))?.version).toBe(0)
    expect((await store.get('templates', 'ws_a', 'tmpl_twice'))?.version).toBe(2)
    expect((await store.get('templates', 'ws_a', 'tmpl_live'))?.subject).toBe('Edited since')
    const versions = await store.list('template_versions', { workspaceId: 'ws_a', limit: 10, offset: 0 })
    expect(versions.total).toBe(1)
    expect<unknown>(versions.rows[0]).toEqual({
      id: 'tmpl_live.v1',
      workspaceId: 'ws_a',
      createdAt: 5,
      updatedAt: 5,
      templateId: 'tmpl_live',
      version: 1,
      publishedAt: 5,
      ...body,
    })
    const byTemplate = await store.list('template_versions', { workspaceId: 'ws_a', filters: { templateId: 'tmpl_live' }, limit: 10, offset: 0 })
    expect(byTemplate.rows.map((row) => row.id)).toEqual(['tmpl_live.v1'])
  })

  test('fills a field that older rows lack, without touching rows that have it', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const seed = demoSeed(Date.now())
    const { billingEmail: _dropped, ...older } = seed.workspace
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    insert.run('workspaces', 'ws_old', 'ws_old', 1, 1, '', JSON.stringify({ ...older, id: 'ws_old', workspaceId: 'ws_old' }))
    insert.run('workspaces', 'ws_new', 'ws_new', 1, 1, '', JSON.stringify({ ...seed.workspace, id: 'ws_new', workspaceId: 'ws_new' }))
    expect((await store.get('workspaces', 'ws_old', 'ws_old'))?.billingEmail).toBeUndefined()
    const backfill = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0002_workspace_billing_email.sql'),
      'utf8',
    )
    db.raw.exec(backfill)
    db.raw.exec(backfill)
    expect((await store.get('workspaces', 'ws_old', 'ws_old'))?.billingEmail).toBe('')
    expect((await store.get('workspaces', 'ws_new', 'ws_new'))?.billingEmail).toBe('billing@example.com')
    expect((await store.get('workspaces', 'ws_old', 'ws_old'))?.name).toBe(seed.workspace.name)
  })

  test('gives a workspace made before it an empty reply address, and keeps one that is set', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const seed = demoSeed(Date.now())
    const { replyTo: _dropped, ...older } = seed.workspace
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    insert.run('workspaces', 'ws_old', 'ws_old', 1, 1, '', JSON.stringify({ ...older, id: 'ws_old', workspaceId: 'ws_old' }))
    insert.run(
      'workspaces',
      'ws_new',
      'ws_new',
      1,
      1,
      '',
      JSON.stringify({ ...seed.workspace, id: 'ws_new', workspaceId: 'ws_new', replyTo: 'help@mail.example.com' }),
    )
    expect((await store.get('workspaces', 'ws_old', 'ws_old'))?.replyTo).toBeUndefined()
    const backfill = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0015_workspace_reply_to.sql'),
      'utf8',
    )
    db.raw.exec(backfill)
    db.raw.exec(backfill)
    expect((await store.get('workspaces', 'ws_old', 'ws_old'))?.replyTo).toBe('')
    expect((await store.get('workspaces', 'ws_new', 'ws_new'))?.replyTo).toBe('help@mail.example.com')
    expect((await store.get('workspaces', 'ws_old', 'ws_old'))?.billingEmail).toBe(seed.workspace.billingEmail)
  })

  test('marks a template made before designs as written in HTML, with its published copy and its versions, and keeps a design that is there', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    const body = { subject: 'Hello', html: '<p>Hi {{NAME}}</p>', text: null, from: '', replyTo: '', defaults: {} }
    const design = { body: [{ kind: 'Text', id: 'b0', text: 'Hi {{NAME}}' }] }
    const shared = { workspaceId: 'ws_a', layout: 'start' }
    const older = { ...shared, id: 'tmpl_old', createdAt: 1, updatedAt: 9, name: 'Old', alias: 'old', status: 'published', ...body, published: { ...body, at: 5 }, version: 1 }
    const draft = { ...shared, id: 'tmpl_draft', createdAt: 2, updatedAt: 2, name: 'Draft', alias: 'draft', status: 'draft', ...body, published: null, version: 0 }
    const built = { ...shared, id: 'tmpl_built', createdAt: 3, updatedAt: 8, name: 'Built', alias: 'built', status: 'published', ...body, design, published: { ...body, design, at: 8 }, version: 1 }
    const version = { id: 'tmpl_old.v1', workspaceId: 'ws_a', createdAt: 5, updatedAt: 5, templateId: 'tmpl_old', version: 1, publishedAt: 5, ...body }
    const kept = { id: 'tmpl_built.v1', workspaceId: 'ws_a', createdAt: 8, updatedAt: 8, templateId: 'tmpl_built', version: 1, publishedAt: 8, ...body, design }
    insert.run('templates', 'ws_a', 'tmpl_old', 1, 9, 'old', JSON.stringify(older))
    insert.run('templates', 'ws_a', 'tmpl_draft', 2, 2, 'draft', JSON.stringify(draft))
    insert.run('templates', 'ws_a', 'tmpl_built', 3, 8, 'built', JSON.stringify(built))
    insert.run('template_versions', 'ws_a', 'tmpl_old.v1', 5, 5, '', JSON.stringify(version))
    insert.run('template_versions', 'ws_a', 'tmpl_built.v1', 8, 8, '', JSON.stringify(kept))
    expect((await store.get('templates', 'ws_a', 'tmpl_old'))?.design).toBeUndefined()
    const backfill = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0018_template_designs.sql'),
      'utf8',
    )
    db.raw.exec(backfill)
    db.raw.exec(backfill)
    const old = await store.get('templates', 'ws_a', 'tmpl_old')
    expect(old?.design).toBeNull()
    expect(old?.published?.design).toBeNull()
    expect(old?.published?.html).toBe(body.html)
    expect(old?.subject).toBe('Hello')
    const untouched = await store.get('templates', 'ws_a', 'tmpl_draft')
    expect(untouched?.design).toBeNull()
    expect(untouched?.published).toBeNull()
    const designed = await store.get('templates', 'ws_a', 'tmpl_built')
    expect<unknown>(designed?.design).toEqual(design)
    expect<unknown>(designed?.published?.design).toEqual(design)
    expect((await store.get('template_versions', 'ws_a', 'tmpl_old.v1'))?.design).toBeNull()
    expect<unknown>((await store.get('template_versions', 'ws_a', 'tmpl_built.v1'))?.design).toEqual(design)
  })

  test('marks a broadcast made before designs as written in HTML, and keeps a design that is there', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    const shared = { workspaceId: 'ws_a', createdAt: 1, updatedAt: 1, audienceId: 'aud_1', topicId: null, scheduledAt: null, sentAt: null, recipients: 8, delivered: 0, from: 'Acme <news@mail.example.com>', replyTo: '', cursor: 0, failed: 0 }
    const design = { body: [{ kind: 'Text', id: 'b0', text: 'Hi {{first_name}}' }] }
    const older = { ...shared, id: 'bc_old', name: 'Old', subject: 'News', status: 'draft', html: '<p>Hi {{first_name}}</p>', text: null }
    const sent = { ...shared, id: 'bc_sent', name: 'Sent', subject: 'Gone out', status: 'sent', sentAt: 5, html: null, text: 'Hi' }
    const built = { ...shared, id: 'bc_built', name: 'Built', subject: 'News', status: 'draft', html: '<p>Hi {{first_name}}</p>', text: 'Hi {{first_name}}', design }
    insert.run('broadcasts', 'ws_a', 'bc_old', 1, 1, 'old news', JSON.stringify(older))
    insert.run('broadcasts', 'ws_a', 'bc_sent', 1, 1, 'sent gone out', JSON.stringify(sent))
    insert.run('broadcasts', 'ws_a', 'bc_built', 1, 1, 'built news', JSON.stringify(built))
    await store.put('audiences', audience('aud_1', 1))
    expect((await store.get('broadcasts', 'ws_a', 'bc_old'))?.design).toBeUndefined()
    const backfill = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0021_broadcast_designs.sql'),
      'utf8',
    )
    db.raw.exec(backfill)
    db.raw.exec(backfill)
    const old = await store.get('broadcasts', 'ws_a', 'bc_old')
    expect(old?.design).toBeNull()
    expect(old?.html).toBe(older.html)
    expect(old?.text).toBeNull()
    expect(old?.subject).toBe('News')
    expect((await store.get('broadcasts', 'ws_a', 'bc_sent'))?.design).toBeNull()
    expect((await store.get('broadcasts', 'ws_a', 'bc_sent'))?.text).toBe('Hi')
    expect<unknown>((await store.get('broadcasts', 'ws_a', 'bc_built'))?.design).toEqual(design)
    expect((await store.get('broadcasts', 'ws_a', 'bc_built'))?.html).toBe(built.html)
    expect(Object.keys((await store.get('audiences', 'ws_a', 'aud_1'))!)).not.toContain('design')
    const found = await store.list('broadcasts', { workspaceId: 'ws_a', search: 'old news', limit: 5, offset: 0 })
    expect(found.rows.map((row) => row.id)).toEqual(['bc_old'])
  })

  test('gives a broadcast that was underway the readers it had not come to, and each its next time', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    const member = (workspaceId: string, audienceId: string, place: number, status: string) => {
      const contactId = `con_${(place * 7919) % 1000}`
      const id = `${audienceId}.${contactId}`
      const at = 10 + Math.floor(place / 3)
      insert.run('memberships', workspaceId, id, at, at, '', JSON.stringify({ id, workspaceId, createdAt: at, updatedAt: at, audienceId, contactId, status }))
    }
    for (let place = 0; place < 90; place += 1) member('ws_a', 'aud_1', place, place % 9 === 4 ? 'unsubscribed' : 'subscribed')
    for (let place = 90; place < 95; place += 1) member('ws_a', 'aud_2', place, 'subscribed')
    for (let place = 95; place < 100; place += 1) member('ws_b', 'aud_1', place, 'subscribed')
    const broadcast = (id: string, extra: Record<string, unknown>) =>
      insert.run('broadcasts', 'ws_a', id, 7, 7, '', JSON.stringify({ id, workspaceId: 'ws_a', createdAt: 7, updatedAt: 7, audienceId: 'aud_1', scheduledAt: null, recipients: 0, failed: 0, cursor: 0, ...extra }))
    broadcast('bc_underway', { status: 'sending', cursor: 30, recipients: 29, failed: 1 })
    broadcast('bc_begun', { status: 'sending' })
    broadcast('bc_planned', { status: 'scheduled', scheduledAt: 500 })
    broadcast('bc_read', { status: 'sending', cursor: 80, recipients: 80 })
    broadcast('bc_draft', { status: 'draft' })
    broadcast('bc_sent', { status: 'sent', cursor: 80, recipients: 80 })
    const state = (id: string, pausedReason: string | null) => {
      insert.run('automations', 'ws_a', id, 7, 7, '', JSON.stringify({ id, workspaceId: 'ws_a', createdAt: 7, updatedAt: 7, status: pausedReason ? 'paused' : 'active', pausedReason }))
      insert.run('automation_states', 'ws_a', id, 7, 9, '', JSON.stringify({ id, workspaceId: 'ws_a', createdAt: 7, updatedAt: 9, dueAt: null }))
    }
    state('aut_limit', 'limit')
    state('aut_manual', 'manual')
    state('aut_active', null)
    const { rows: left } = await store.list('memberships', { workspaceId: 'ws_a', filters: { audienceId: 'aud_1', status: 'subscribed' }, limit: 100, offset: 30, oldestFirst: true })
    const backfill = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0057_broadcast_turns.sql'),
      'utf8',
    )
    db.raw.exec(backfill)
    db.raw.exec(backfill)
    const underway = (await store.get('broadcasts', 'ws_a', 'bc_underway'))!
    expect(left).toHaveLength(50)
    expect(underway.going.flat().toSorted()).toEqual(left.map((row) => row.contactId).toSorted())
    expect(underway.going.every((group) => group.length > 0 && group.length <= DASHBOARD_BROADCAST_CHUNK)).toBe(true)
    expect(underway).toMatchObject({ status: 'sending', recipients: 29, failed: 1, dueAt: 7, aside: {}, pausedReason: null })
    expect(await store.walk('memberships', { workspaceId: 'ws_a', prefix: 'aud_1.', after: underway.after, limit: 5 })).toEqual([])
    expect(await store.get('broadcasts', 'ws_a', 'bc_begun')).toMatchObject({ dueAt: 7, after: null, going: [], pausedReason: null })
    expect(await store.get('broadcasts', 'ws_a', 'bc_planned')).toMatchObject({ dueAt: 500, after: null, going: [] })
    expect(await store.get('broadcasts', 'ws_a', 'bc_read')).toMatchObject({ dueAt: 7, going: [] })
    expect(await store.get('broadcasts', 'ws_a', 'bc_draft')).toMatchObject({ dueAt: null, going: [], aside: {} })
    expect(await store.get('broadcasts', 'ws_a', 'bc_sent')).toMatchObject({ dueAt: null, going: [], recipients: 80 })
    expect(await store.get('automation_states', 'ws_a', 'aut_limit')).toMatchObject({ dueAt: 9, limitId: null })
    expect(await store.get('automation_states', 'ws_a', 'aut_manual')).toMatchObject({ dueAt: null, limitId: null })
    expect(await store.get('automation_states', 'ws_a', 'aut_active')).toMatchObject({ dueAt: null, limitId: null })
    const claimed = await store.claimDue('broadcasts', 499, 900, 10)
    expect(claimed.map((row) => row.id).toSorted()).toEqual(['bc_begun', 'bc_read', 'bc_underway'])
  })

  test('fills in what an inbox made before its migration lacks, and changes no other row', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query('INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)')
    const row = (collection: string, id: string, extra: Record<string, unknown>) =>
      insert.run(collection, 'ws_a', id, 7, 7, '', JSON.stringify({ id, workspaceId: 'ws_a', createdAt: 7, updatedAt: 7, ...extra }))
    row('inboxes', 'inb_early', { address: 'support@acme.test' })
    row('inboxes', 'inb_now', { address: 'help@acme.test', receivingAddress: 'fwd-1@acme.test', forwardedAt: 9, blocked: ['@junk.test'] })
    row('inbox_threads', 'thr_early', { inboxId: 'inb_early' })
    row('inbox_threads', 'thr_now', { inboxId: 'inb_now', verified: true })
    row('inbox_emails', 'in_early', { inboxId: 'inb_early' })
    row('inbox_emails', 'in_between', { inboxId: 'inb_early', senderCheck: 'failed', newcomer: true })
    row('inbox_emails', 'in_now', { inboxId: 'inb_now', senderCheck: 'verified', newcomer: false, automatic: true })
    row('contacts', 'con_1', { email: 'ada@example.com' })
    const backfill = readFileSync(join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0060_inboxes.sql'), 'utf8')
    db.raw.exec(backfill)
    db.raw.exec(backfill)
    expect(await store.get('inboxes', 'ws_a', 'inb_early')).toMatchObject({ address: 'support@acme.test', receivingAddress: null, forwardedAt: null, blocked: [] })
    expect(await store.get('inboxes', 'ws_a', 'inb_now')).toMatchObject({ receivingAddress: 'fwd-1@acme.test', forwardedAt: 9, blocked: ['@junk.test'] })
    expect(await store.get('inbox_threads', 'ws_a', 'thr_early')).toMatchObject({ inboxId: 'inb_early', verified: false })
    expect(await store.get('inbox_threads', 'ws_a', 'thr_now')).toMatchObject({ verified: true })
    expect(await store.get('inbox_emails', 'ws_a', 'in_early')).toMatchObject({ senderCheck: null, newcomer: false, automatic: false })
    expect(await store.get('inbox_emails', 'ws_a', 'in_between')).toMatchObject({ senderCheck: 'failed', newcomer: true, automatic: false })
    expect(await store.get('inbox_emails', 'ws_a', 'in_now')).toMatchObject({ senderCheck: 'verified', newcomer: false, automatic: true })
    expect(Object.keys((await store.get('contacts', 'ws_a', 'con_1'))!)).toHaveLength(5)
  })

  test('uses the hash index to find an API key', async () => {
    const db = sqliteD1()
    const plan = db.raw
      .query(
        "EXPLAIN QUERY PLAN SELECT data FROM dashboard_rows WHERE collection = ? AND json_extract(data, '$.hash') = ? LIMIT 1",
      )
      .all('api_keys', 'abc') as { detail: string }[]
    expect(plan.map((step) => step.detail).join(' ')).toContain('dashboard_rows_hash')
    const listing = db.raw
      .query(
        'EXPLAIN QUERY PLAN SELECT data FROM dashboard_rows WHERE collection = ? AND workspace_id = ? ORDER BY created_at DESC, rowid DESC LIMIT ? OFFSET ?',
      )
      .all('emails', 'ws_a', 10, 0) as { detail: string }[]
    expect(listing.map((step) => step.detail).join(' ')).toContain('dashboard_rows_recent')
    expect(listing.map((step) => step.detail).join(' ')).not.toContain('TEMP B-TREE')
    const onward = db.raw
      .query(
        'EXPLAIN QUERY PLAN SELECT data FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND (created_at, rowid) < (SELECT created_at, rowid FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id = ?) ORDER BY created_at DESC, rowid DESC LIMIT ? OFFSET ?',
      )
      .all('emails', 'ws_a', 'emails', 'ws_a', 'em_1', 10, 0) as { detail: string }[]
    expect(onward.map((step) => step.detail).join(' ')).toContain('dashboard_rows_recent')
    expect(onward.map((step) => step.detail).join(' ')).toContain('dashboard_rows_key')
    expect(onward.map((step) => step.detail).join(' ')).not.toContain('TEMP B-TREE')
    const cleanup = db.raw
      .query(
        "EXPLAIN QUERY PLAN SELECT rowid FROM dashboard_rows WHERE collection IN ('idempotency', 'throttles', 'platform_events', 'webhook_deliveries', 'event_logs', 'usage_reports', 'notices', 'visits', 'workspace_orders', 'system_mails', 'system_mail_events') AND collection = ? AND created_at < ? LIMIT ?",
      )
      .all('usage_reports', 5, 10) as { detail: string }[]
    expect(cleanup.map((step) => step.detail).join(' ')).toContain('dashboard_rows_age')
    expect(claimPlanOf(db, 'automation_runs')).toContain('dashboard_rows_due')
    expect(claimPlanOf(db, 'automation_runs')).not.toContain('SCAN dashboard_rows')
    const held = db.raw
      .query(
        "EXPLAIN QUERY PLAN SELECT DISTINCT json_extract(data, '$.email') AS value FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND json_extract(data, '$.email') IN (?, ?)",
      )
      .all('contacts', 'ws_a', 'a@example.com', 'b@example.com') as { detail: string }[]
    expect(held.map((step) => step.detail).join(' ')).toContain('dashboard_rows_email')
    for (const [field, index] of [
      ['waitKey', 'dashboard_rows_wait'],
      ['activeKey', 'dashboard_rows_active'],
      ['parked', 'dashboard_rows_parked'],
    ]) {
      const lookup = db.raw
        .query(
          `EXPLAIN QUERY PLAN SELECT data FROM dashboard_rows WHERE collection = ? AND json_extract(data, '$.${field}') = ? ORDER BY created_at ASC, rowid ASC LIMIT ?`,
        )
        .all('automation_runs', 'x', 10) as { detail: string }[]
      expect(lookup.map((step) => step.detail).join(' ')).toContain(index)
    }
    const people = db.raw
      .query(
        "EXPLAIN QUERY PLAN SELECT data FROM dashboard_rows WHERE collection = ? AND json_extract(data, '$.email') = ? ORDER BY created_at ASC, rowid ASC LIMIT ?",
      )
      .all('contacts', 'ada@example.com', 10) as { detail: string }[]
    expect(people.map((step) => step.detail).join(' ')).toContain('dashboard_rows_email')
    for (const [field, index] of [
      ['userId', 'dashboard_rows_user'],
      ['email', 'dashboard_rows_email'],
    ]) {
      const lookup = db.raw
        .query(
          `EXPLAIN QUERY PLAN SELECT data FROM dashboard_rows WHERE collection = ? AND json_extract(data, '$.${field}') = ? ORDER BY created_at ASC, rowid ASC LIMIT ?`,
        )
        .all('members', 'x', 10) as { detail: string }[]
      expect(lookup.map((step) => step.detail).join(' ')).toContain(index)
    }
  })
})
