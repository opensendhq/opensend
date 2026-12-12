import { describe, expect, test } from 'bun:test'

import {
  bareEnglish,
  catalogKeys,
  isCopyProp,
  keyReads,
  looksLikeEnglish,
  unusedKeys,
} from '@/messages/check'
import {
  MESSAGES_TEST_BARE,
  MESSAGES_TEST_BARE_FOUND,
  MESSAGES_TEST_CATALOG,
  MESSAGES_TEST_CLEAN,
  MESSAGES_TEST_COPY_PROPS,
  MESSAGES_TEST_KEYS,
  MESSAGES_TEST_NOT_WORDS,
  MESSAGES_TEST_OTHER_PROPS,
  MESSAGES_TEST_SOURCES,
  MESSAGES_TEST_UNUSED,
  MESSAGES_TEST_WORDS,
} from '@/messages/constants'

describe('the catalog', () => {
  test('every message is a dotted key, and the schema is not a message', () => {
    expect(catalogKeys(MESSAGES_TEST_CATALOG)).toEqual(MESSAGES_TEST_KEYS)
  })
})

describe('keys read in code', () => {
  test('a quoted key and a template that starts with a key are read', () => {
    expect(keyReads(MESSAGES_TEST_SOURCES.join('\n'))).toEqual({
      literals: [MESSAGES_TEST_KEYS[0]],
      prefixes: ['demo.rows.'],
    })
  })

  test('a key that no code reads is reported, and only that one', () => {
    expect(unusedKeys(MESSAGES_TEST_KEYS, MESSAGES_TEST_SOURCES)).toEqual(MESSAGES_TEST_UNUSED)
  })

  test('with no code at all, every key is unused', () => {
    expect(unusedKeys(MESSAGES_TEST_KEYS, [])).toEqual(MESSAGES_TEST_KEYS)
  })
})

describe('bare English in the dashboard', () => {
  test('JSX text, a copy prop and a string child are found', () => {
    const found = bareEnglish(MESSAGES_TEST_BARE).map(
      (finding) => `${finding.line}:${finding.kind}:${finding.name}`,
    )
    expect(found).toEqual(MESSAGES_TEST_BARE_FOUND)
  })

  test('keys, classes, ids, a MIME type, one letter and an entity are not English', () => {
    expect(bareEnglish(MESSAGES_TEST_CLEAN)).toEqual([])
  })

  test('two letters make a word, and a MIME type, one letter or an entity does not', () => {
    for (const text of MESSAGES_TEST_WORDS) {
      expect({ text, english: looksLikeEnglish(text) }).toEqual({ text, english: true })
    }
    for (const text of MESSAGES_TEST_NOT_WORDS) {
      expect({ text, english: looksLikeEnglish(text) }).toEqual({ text, english: false })
    }
  })

  test('a copy prop is named for what a person reads, an id or a class is not', () => {
    for (const name of MESSAGES_TEST_COPY_PROPS) {
      expect({ name, copy: isCopyProp(name) }).toEqual({ name, copy: true })
    }
    for (const name of MESSAGES_TEST_OTHER_PROPS) {
      expect({ name, copy: isCopyProp(name) }).toEqual({ name, copy: false })
    }
  })
})
