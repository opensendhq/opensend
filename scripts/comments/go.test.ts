import { describe, expect, test } from 'bun:test'

import { COMMENTS_GO_CASES, LANGUAGES } from '@/comments/constants'
import { applyEdits } from '@/comments/remove'
import { languageOf, scanSource } from '@/comments/scan'

describe('Go and its module files', () => {
  test('a Go source, a test, a module file and a workspace file are read as Go', () => {
    expect(languageOf('sdks/go/client.go')).toBe(LANGUAGES.GO)
    expect(languageOf('sdks/go/client_test.go')).toBe(LANGUAGES.GO)
    expect(languageOf('sdks/go/go.mod')).toBe(LANGUAGES.GO)
    expect(languageOf('go.work')).toBe(LANGUAGES.GO)
    expect(languageOf('sdks/go/go.sum')).toBeNull()
    expect(languageOf('sdks/go/cargo.mod')).toBeNull()
  })

  for (const { name, path, source, expected } of COMMENTS_GO_CASES) {
    test(name, () => {
      expect(applyEdits(source, scanSource(path, source) ?? [])).toBe(expected)
    })
  }

  test('a file with nothing to remove gives no edit', () => {
    for (const { path, expected } of COMMENTS_GO_CASES) {
      expect({ path, edits: scanSource(path, expected) }).toEqual({ path, edits: [] })
    }
  })
})
