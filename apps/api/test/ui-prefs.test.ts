import { describe, expect, test } from 'bun:test'
import { resolve } from 'node:path'
import { UI_PREFS_LIMITS } from '#api/constants/schemas'
import { mergeUiPrefs, uiPrefsOf } from '#api/lib/schemas'

const entry = (value: unknown, updatedAt: unknown = 1) => ({ value, updatedAt })

const PRODUCT_CODE = resolve(import.meta.dir, '../../../packages/app')
const TIMEOUT_MS = 30_000

const TWO_TABS = `
const held = new Map()
const told = []
globalThis.localStorage = {
  getItem: (key) => held.get(key) ?? null,
  setItem: (key, value) => held.set(key, value),
  removeItem: (key) => held.delete(key),
}
globalThis.window = { addEventListener: (name, listen) => told.push(listen) }
const { uiPrefsPanelStorage } = await import('@repo/ui/lib/ui-prefs')
uiPrefsPanelStorage.setItem('editor', 'half')
const [key] = held.keys()
const preview = { value: 'wide', updatedAt: Date.now() + 1 }
held.set(key, JSON.stringify({ ...JSON.parse(held.get(key)), 'panels.preview': preview }))
for (const listen of told) listen({ key })
uiPrefsPanelStorage.setItem('editor', 'narrow')
const stored = JSON.parse(held.get(key))
console.log(JSON.stringify({ here: uiPrefsPanelStorage.getItem('preview'), stored: Object.keys(stored).sort() }))
`

describe('the preferences a browser stored', () => {
  test('are read when every one of them has the right shape', () => {
    const stored = {
      open: entry(true),
      width: entry(240.5),
      theme: entry('dark'),
      order: entry(['a', 'b']),
    }
    expect<unknown>(uiPrefsOf(stored)).toEqual(stored)
    expect<unknown>(uiPrefsOf({ open: { ...entry(false), extra: 1 } })).toEqual({ open: entry(false) })
    expect(uiPrefsOf({})).toEqual({})
  })

  test('are dropped as a whole when one of them does not', () => {
    const wrong = [
      { a: entry(null) },
      { a: entry(Number.NaN) },
      { a: entry(Number.POSITIVE_INFINITY) },
      { a: entry({}) },
      { a: entry([1]) },
      { a: entry('x'.repeat(UI_PREFS_LIMITS.STRING + 1)) },
      { a: entry(Array(UI_PREFS_LIMITS.LIST + 1).fill('x')) },
      { a: entry(['x'.repeat(UI_PREFS_LIMITS.LIST_ITEM + 1)]) },
      { a: entry(true, -1) },
      { a: entry(true, 1.5) },
      { a: entry(true, '1') },
      { a: { value: true } },
      { a: true },
      { '': entry(true) },
      { ['x'.repeat(UI_PREFS_LIMITS.KEY + 1)]: entry(true) },
    ]
    for (const stored of wrong) expect(uiPrefsOf({ ok: entry(true), ...stored })).toEqual({})
    for (const stored of [null, [], 'text', 1, undefined]) expect(uiPrefsOf(stored)).toEqual({})
  })

  test('keep the newer of two values', () => {
    const here = { a: { value: 1, updatedAt: 1 }, b: { value: 1, updatedAt: 5 } }
    const there = { a: { value: 2, updatedAt: 2 }, b: { value: 2, updatedAt: 4 } }
    expect(mergeUiPrefs(here, there)).toEqual({ a: there.a, b: here.b })
  })
})

describe('the sizes of the panels', () => {
  test(
    'one tab keeps what another tab saved when it saves a size of its own',
    () => {
      const run = Bun.spawnSync(['bun', '-e', TWO_TABS], { cwd: PRODUCT_CODE, stderr: 'pipe' })
      if (run.exitCode !== 0) throw new Error(run.stderr.toString())
      expect(JSON.parse(run.stdout.toString())).toEqual({
        here: 'wide',
        stored: ['panels.editor', 'panels.preview'],
      })
    },
    TIMEOUT_MS,
  )
})
