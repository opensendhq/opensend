import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ADMIN_ROLE_TRAILING_COMMA } from '#api/constants/admin-role'
import {
  DASHBOARD_HOLDERS_MAX,
  DASHBOARD_KEPT_ROW_MS,
  DASHBOARD_KEPT_ROWS_MAX,
} from '#api/constants/dashboard-trips'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { askedOnce } from '#api/lib/dashboard/ask-once'
import { holdersIn } from '#api/lib/dashboard/holders'
import { keptRows } from '#api/lib/dashboard/kept-rows'
import { inLanes } from '#api/lib/dashboard/lanes'
import { openApiText } from '#api/lib/dashboard/openapi-text'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'

const clocked = () => {
  const clock = { now: 1_000 }
  return { clock, rows: keptRows(() => clock.now) }
}

describe('a row kept for a second', () => {
  test('is given again while it is fresh, and not a moment longer', () => {
    const { clock, rows } = clocked()
    rows.keep('ws_1', 'first', rows.asked())
    clock.now += DASHBOARD_KEPT_ROW_MS - 1
    expect(rows.text('ws_1')).toBe('first')
    clock.now += 1
    expect(rows.text('ws_1')).toBeNull()
    expect(rows.text('ws_2')).toBeNull()
  })

  test('is hidden while it is being written, and is what was written afterwards', () => {
    const { rows } = clocked()
    rows.keep('ws_1', 'first', rows.asked())
    const writing = rows.writing('ws_1')
    expect(rows.text('ws_1')).toBeNull()
    rows.wrote('ws_1', writing, 'second')
    expect(rows.text('ws_1')).toBe('second')
  })

  test('is never put back by a read that was asked before a write', () => {
    const { rows } = clocked()
    const early = rows.asked()
    const writing = rows.writing('ws_1')
    rows.keep('ws_1', 'before the write', early)
    expect(rows.text('ws_1')).toBeNull()
    rows.wrote('ws_1', writing, 'after the write')
    rows.keep('ws_1', 'before the write', early)
    expect(rows.text('ws_1')).toBe('after the write')
  })

  test('is not kept when two writes crossed, since nobody knows which came last', () => {
    const { rows } = clocked()
    const one = rows.writing('ws_1')
    const two = rows.writing('ws_1')
    rows.wrote('ws_1', one, 'one')
    rows.wrote('ws_1', two, 'two')
    expect(rows.text('ws_1')).toBeNull()
  })

  test('goes when everything is forgotten, and a read asked before that does not bring it back', () => {
    const { rows } = clocked()
    const early = rows.asked()
    rows.keep('ws_1', 'first', early)
    rows.forget()
    rows.keep('ws_1', 'first', early)
    expect(rows.text('ws_1')).toBeNull()
  })

  test('makes room by letting the oldest go, and an old read cannot come back for it', () => {
    const { rows } = clocked()
    const early = rows.asked()
    rows.writing('ws_0')
    for (let place = 1; place <= DASHBOARD_KEPT_ROWS_MAX; place += 1) rows.writing(`ws_${place}`)
    rows.keep('ws_0', 'stale', early)
    expect(rows.text('ws_0')).toBeNull()
  })
})

describe('who last held a key or a session', () => {
  test('is known for each store apart, and only so many are', () => {
    const here = holdersIn(memoryDashboardStore())
    const store = memoryDashboardStore()
    const there = holdersIn(store)
    const holder = { personId: 'usr_1', workspaceId: 'ws_1' }
    here.note('mark', holder)
    expect(here.of('mark')).toEqual(holder)
    expect(there.of('mark')).toBeNull()
    expect(holdersIn(store)).toBe(there)
    for (let place = 0; place < DASHBOARD_HOLDERS_MAX; place += 1) here.note(`mark_${place}`, holder)
    expect(here.of('mark')).toBeNull()
    expect(here.of(`mark_${DASHBOARD_HOLDERS_MAX - 1}`)).toEqual(holder)
  })
})

describe('work for after the answer', () => {
  test('is handed over where something keeps it alive, and waited for where nothing does', async () => {
    const done: string[] = []
    const handed: Promise<unknown>[] = []
    const work = async () => {
      await Bun.sleep(2)
      done.push('done')
    }
    await afterwards((later) => void handed.push(later), 'test', work)
    expect(done).toEqual([])
    await Promise.all(handed)
    expect(done).toEqual(['done'])
    await afterwards(undefined, 'test', work)
    expect(done).toEqual(['done', 'done'])
  })

  test('never fails the request it came from', async () => {
    const handed: Promise<unknown>[] = []
    const broken = async () => {
      throw new Error('the database is away')
    }
    await afterwards(undefined, 'test', broken)
    await afterwards((later) => void handed.push(later), 'test', broken)
    expect(await Promise.all(handed)).toEqual([undefined])
  })
})

describe('things asked together', () => {
  test('one question is asked once, however many want the answer', async () => {
    let asked = 0
    const held = new Map<string, Promise<number>>()
    const ask = async () => {
      asked += 1
      return asked
    }
    expect(await Promise.all([askedOnce(held, 'a', ask), askedOnce(held, 'a', ask), askedOnce(held, 'b', ask)])).toEqual([1, 1, 2])
    expect(asked).toBe(2)
  })

  test('lanes keep the order of the answers and never run more than they are', async () => {
    let running = 0
    let most = 0
    const items = Array.from({ length: 25 }, (_, place) => place)
    const answers = await inLanes(items, 6, async (item) => {
      running += 1
      most = Math.max(most, running)
      await Bun.sleep((item * 7) % 5)
      running -= 1
      return item * 2
    })
    expect(answers).toEqual(items.map((item) => item * 2))
    expect(most).toBe(6)
    expect(await inLanes([], 6, async () => 1)).toEqual([])
    expect(await inLanes([1, 2], 0, async (item) => item)).toEqual([1, 2])
    await expect(inLanes(items, 3, async (item) => { if (item === 4) throw new Error('four'); return item })).rejects.toThrow('four')
  })

  test('a failure in one lane stops the others before their next item', async () => {
    const begun: number[] = []
    const items = Array.from({ length: 25 }, (_, place) => place)
    const working = inLanes(items, 3, async (item) => {
      begun.push(item)
      await Bun.sleep(1)
      if (item === 4) throw new Error('four')
      return item
    })
    await expect(working).rejects.toThrow('four')
    await Bun.sleep(15)
    expect(begun.length).toBeLessThanOrEqual(7)
  })
})

describe('what is made once for every start of the API', () => {
  test('the OpenAPI document is written once for each address of the site', () => {
    const ours = openApiText('https://one.example.com')
    expect(openApiText('https://one.example.com')).toBe(ours)
    expect(JSON.parse(ours).openapi).toStartWith('3.')
    expect(ours).toContain('https://one.example.com')
    expect(openApiText('https://two.example.com')).not.toContain('https://one.example.com')
  })

  test('both APIs run beside the database and are uploaded small, with the map of their lines', () => {
    for (const file of ['wrangler.dashboard.jsonc', 'wrangler.admin.jsonc']) {
      const config = JSON.parse(readFileSync(join(import.meta.dir, '..', file), 'utf8').replaceAll(ADMIN_ROLE_TRAILING_COMMA, '$1'))
      expect(config).toMatchObject({ minify: true, upload_source_maps: true, placement: { region: 'aws:eu-south-1' } })
    }
  })
})
