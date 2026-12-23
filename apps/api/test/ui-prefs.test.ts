import { describe, expect, test } from 'bun:test'
import { UI_PREFS_LIMITS } from '#api/constants/schemas'
import { mergeUiPrefs, uiPrefsOf } from '#api/lib/schemas'

const entry = (value: unknown, updatedAt: unknown = 1) => ({ value, updatedAt })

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
