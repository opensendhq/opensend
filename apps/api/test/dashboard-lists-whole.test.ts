import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'

interface Window {
  limit: number
  offset: number
  cursor?: string
}

const PRODUCT_CODE = join(import.meta.dir, '../../../packages/app')
const { dashboardExportRows } = await import(join(PRODUCT_CODE, 'lib/dashboard-export'))
const { DASHBOARD_EXPORT_MAX_ROWS, DASHBOARD_EXPORT_PAGES_AT_ONCE } = await import(
  join(PRODUCT_CODE, 'constants/dashboard-export')
)
const { wantedValue } = await import(join(PRODUCT_CODE, 'lib/wanted-value'))

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const listOf = (total: number, { waits = 1, counted = true } = {}) => {
  const asked: Window[] = []
  const state = { open: 0, most: 0 }
  const page = async (window: Window) => {
    asked.push(window)
    state.open += 1
    state.most = Math.max(state.most, state.open)
    await pause(waits * (window.offset % 300 === 0 ? 3 : 1))
    state.open -= 1
    const from = window.cursor ? Number(window.cursor) : window.offset
    const data = Array.from({ length: Math.max(0, Math.min(window.limit, total - from)) }, (_, at) => ({ id: from + at }))
    if (counted) return { data, total, hasMore: from + data.length < total }
    const next = from + data.length
    return { data, hasMore: next < total, next: next < total ? String(next) : null }
  }
  return { asked, state, page }
}

describe('a list saved whole', () => {
  test('is asked for in pages side by side and keeps its order', async () => {
    const list = listOf(1_234)
    const rows: { id: number }[] = await dashboardExportRows(list.page)
    expect(rows.map(({ id }) => id)).toEqual(Array.from({ length: 1_234 }, (_, at) => at))
    expect(list.asked.map(({ offset }) => offset).sort((a, b) => a - b)).toEqual(
      Array.from({ length: 13 }, (_, at) => at * 100),
    )
    expect(list.state.most).toBe(DASHBOARD_EXPORT_PAGES_AT_ONCE)
  })

  test('asks once when one page holds it all, and stops at the most a file holds', async () => {
    const short = listOf(100)
    expect(await dashboardExportRows(short.page)).toHaveLength(100)
    expect(short.asked).toHaveLength(1)
    const none = listOf(0)
    expect(await dashboardExportRows(none.page)).toEqual([])
    expect(none.asked).toHaveLength(1)
    const long = listOf(DASHBOARD_EXPORT_MAX_ROWS + 950, { waits: 0 })
    expect(await dashboardExportRows(long.page)).toHaveLength(DASHBOARD_EXPORT_MAX_ROWS)
    expect(long.asked).toHaveLength(DASHBOARD_EXPORT_MAX_ROWS / 100)
  })

  test('goes page after page when only a page says where the next one starts', async () => {
    const list = listOf(250, { counted: false })
    const rows: { id: number }[] = await dashboardExportRows(list.page)
    expect(rows.map(({ id }) => id)).toEqual(Array.from({ length: 250 }, (_, at) => at))
    expect(list.asked.map(({ cursor }) => cursor)).toEqual([undefined, '100', '200'])
    expect(list.state.most).toBe(1)
  })

  test('goes on past a page that holds nothing while the next one is named, and ends where none is', async () => {
    const asked: (string | undefined)[] = []
    const pages: Record<string, { data: { id: number }[]; hasMore: boolean; next: string | null }> = {
      '': { data: [], hasMore: true, next: 'b' },
      b: { data: [{ id: 1 }], hasMore: true, next: 'c' },
      c: { data: [], hasMore: true, next: 'd' },
      d: { data: [{ id: 2 }], hasMore: false, next: null },
    }
    const page = async ({ cursor }: Window) => {
      asked.push(cursor)
      return pages[cursor ?? '']!
    }
    expect(await dashboardExportRows(page)).toEqual([{ id: 1 }, { id: 2 }])
    expect(asked).toEqual([undefined, 'b', 'c', 'd'])
    asked.length = 0
    const standing = async ({ cursor }: Window) => {
      asked.push(cursor)
      return { data: [], hasMore: true, next: 'same' }
    }
    expect(await dashboardExportRows(standing)).toEqual([])
    expect(asked).toEqual([undefined, 'same'])
    asked.length = 0
    const unnamed = async ({ cursor }: Window) => {
      asked.push(cursor)
      return { data: [], hasMore: true }
    }
    expect(await dashboardExportRows(unnamed)).toEqual([])
    expect(asked).toHaveLength(1)
  })

  test('says so when one of its pages could not be read', async () => {
    const list = listOf(500)
    const failing = (window: Window) =>
      window.offset === 300 ? Promise.reject(new Error('unreachable')) : list.page(window)
    await expect(dashboardExportRows(failing)).rejects.toThrow('unreachable')
  })

  test('a page that fails ends the asking', async () => {
    const list = listOf(DASHBOARD_EXPORT_MAX_ROWS)
    const failing = (window: Window) =>
      window.offset === 300 ? Promise.reject(new Error('unreachable')) : list.page(window)
    await expect(dashboardExportRows(failing)).rejects.toThrow('unreachable')
    await pause(40)
    expect(list.asked.length).toBeLessThanOrEqual(DASHBOARD_EXPORT_PAGES_AT_ONCE + 2)
  })
})

describe('a switch that is being saved', () => {
  test('shows what was asked for until the answer is there', () => {
    expect(wantedValue({ isPending: true, variables: { usage: false } }, 'usage', true)).toBe(false)
    expect(wantedValue({ isPending: true, variables: { billing: false } }, 'usage', true)).toBe(true)
    expect(wantedValue({ isPending: false, variables: { usage: false } }, 'usage', true)).toBe(true)
    expect(wantedValue({ isPending: false, variables: undefined }, 'usage', false)).toBe(false)
  })
})
