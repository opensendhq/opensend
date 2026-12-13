import { describe, expect, test } from 'bun:test'

import { COMMENTS_PHP_CASES, LANGUAGES, PHP_SCANNER_COMMAND } from '@/comments/constants'
import { applyEdits } from '@/comments/remove'
import { languageOf, scanSource } from '@/comments/scan'

const installed = Bun.which(PHP_SCANNER_COMMAND) !== null

describe('PHP', () => {
  test('a PHP source is read as PHP, and its manifest as JSON', () => {
    expect(languageOf('sdks/php/src/Client.php')).toBe(LANGUAGES.PHP)
    expect(languageOf('sdks/php/tests/all.php')).toBe(LANGUAGES.PHP)
    expect(languageOf('sdks/php/composer.json')).toBe(LANGUAGES.JSON)
    expect(languageOf('sdks/php/composer.lock')).toBeNull()
  })

  for (const { name, path, source, expected } of COMMENTS_PHP_CASES) {
    test.skipIf(!installed)(name, () => {
      expect(applyEdits(source, scanSource(path, source) ?? [])).toBe(expected)
    })
  }

  test.skipIf(!installed)('a file with nothing to remove gives no edit', () => {
    for (const { path, expected } of COMMENTS_PHP_CASES) {
      expect({ path, edits: scanSource(path, expected) }).toEqual({ path, edits: [] })
    }
  })

  test.skipIf(!installed)('a file PHP cannot read is left alone, not guessed at', () => {
    expect(scanSource('broken.php', '<?php\nfunction (\n')).toBeNull()
  })
})
