import { describe, expect, test } from 'bun:test'

import { COMMENTS_RUST_CASES, LANGUAGES } from '@/comments/constants'
import { applyEdits } from '@/comments/remove'
import { languageOf, scanSource } from '@/comments/scan'

describe('Rust', () => {
  test('a Rust source is read as Rust, and its manifest as TOML', () => {
    expect(languageOf('sdks/rust/src/lib.rs')).toBe(LANGUAGES.RUST)
    expect(languageOf('sdks/rust/tests/client.rs')).toBe(LANGUAGES.RUST)
    expect(languageOf('sdks/rust/Cargo.toml')).toBe(LANGUAGES.TOML)
    expect(languageOf('sdks/rust/Cargo.lock')).toBeNull()
  })

  for (const { name, path, source, expected } of COMMENTS_RUST_CASES) {
    test(name, () => {
      expect(applyEdits(source, scanSource(path, source) ?? [])).toBe(expected)
    })
  }

  test('a file with nothing to remove gives no edit', () => {
    for (const { path, expected } of COMMENTS_RUST_CASES) {
      expect({ path, edits: scanSource(path, expected) }).toEqual({ path, edits: [] })
    }
  })
})
