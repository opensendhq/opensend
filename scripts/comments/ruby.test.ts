import { describe, expect, test } from 'bun:test'

import { COMMENTS_RUBY_CASES, LANGUAGES } from '@/comments/constants'
import { applyEdits } from '@/comments/remove'
import { languageOf, scanSource } from '@/comments/scan'

describe('Ruby and its manifests', () => {
  test('a Ruby source, a gemspec, a Rakefile and a Gemfile are read as Ruby', () => {
    expect(languageOf('sdks/ruby/lib/package/client.rb')).toBe(LANGUAGES.RUBY)
    expect(languageOf('sdks/ruby/package.gemspec')).toBe(LANGUAGES.RUBY)
    expect(languageOf('sdks/ruby/Rakefile')).toBe(LANGUAGES.RUBY)
    expect(languageOf('sdks/ruby/Gemfile')).toBe(LANGUAGES.RUBY)
    expect(languageOf('sdks/ruby/tasks/build.rake')).toBe(LANGUAGES.RUBY)
    expect(languageOf('sdks/ruby/Gemfile.lock')).toBeNull()
  })

  for (const { name, path, source, expected } of COMMENTS_RUBY_CASES) {
    test(name, () => {
      expect(applyEdits(source, scanSource(path, source) ?? [])).toBe(expected)
    })
  }

  test('a file with nothing to remove gives no edit', () => {
    for (const { path, expected } of COMMENTS_RUBY_CASES) {
      expect({ path, edits: scanSource(path, expected) }).toEqual({ path, edits: [] })
    }
  })
})
