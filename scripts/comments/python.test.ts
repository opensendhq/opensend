import { describe, expect, test } from 'bun:test'

import { COMMENTS_PYTHON_CASES, LANGUAGES } from '@/comments/constants'
import { applyEdits } from '@/comments/remove'
import { languageOf, scanSource } from '@/comments/scan'

describe('Python and its manifest', () => {
  test('a Python source and a stub are read as Python', () => {
    expect(languageOf('sdks/python/src/package/client.py')).toBe(LANGUAGES.PYTHON)
    expect(languageOf('sdks/python/src/package/types.pyi')).toBe(LANGUAGES.PYTHON)
    expect(languageOf('sdks/python/src/package/py.typed')).toBeNull()
  })

  for (const { name, path, source, expected } of COMMENTS_PYTHON_CASES) {
    test(name, () => {
      expect(applyEdits(source, scanSource(path, source) ?? [])).toBe(expected)
    })
  }

  test('a file with nothing to remove gives no edit', () => {
    for (const { path, expected } of COMMENTS_PYTHON_CASES) {
      expect({ path, edits: scanSource(path, expected) }).toEqual({ path, edits: [] })
    }
  })
})
