import { describe, expect, test } from 'bun:test'

import {
  RELEASE_ENVLESS_PROJECT,
  RELEASE_ONLY,
  RELEASE_PACKAGE_NAMES,
  RELEASE_TAG_LANGUAGES,
  RELEASE_TOKEN_NAMES,
  RELEASE_TOKENS,
  RELEASE_TEST_CRATES,
  RELEASE_TEST_VERSION,
  releaseCratePrefix,
  releaseMissingTokens,
  releaseTag,
  releaseTagMessage,
  releaseWanted,
} from '@/release/constants'
import type { ReleaseOnly } from '@/release/types'

const parts = (): ReleaseOnly[] => Object.values(RELEASE_ONLY) as ReleaseOnly[]

describe('what a release run takes', () => {
  test('a run with no name takes every package, so a publish releases each one that is ready', () => {
    expect(parts().filter((name) => !releaseWanted(name, null))).toEqual([])
  })

  test('a name takes that package alone', () => {
    for (const name of parts()) {
      expect(parts().filter((each) => releaseWanted(each, name))).toEqual([name])
    }
  })
})

describe('the tokens a publish reads', () => {
  test('every package names the tokens its registry takes, and the builds never see one', () => {
    for (const part of parts()) {
      for (const token of RELEASE_TOKENS[part]) expect(RELEASE_TOKEN_NAMES).toContain(token.name)
    }
  })

  test('a missing token is named with where to make it and the command that sets it, never a value', () => {
    const tokens = RELEASE_TOKENS[RELEASE_ONLY.RUST]
    const message = releaseMissingTokens(tokens)
    for (const token of tokens) {
      expect(message).toContain(token.name)
      expect(message).toContain(`envless var set ${token.name}`)
    }
    expect(message).toContain(`--project ${RELEASE_ENVLESS_PROJECT}`)
  })
})

describe('the tags and the addresses of a release', () => {
  test('each package is tagged with its own name and version', () => {
    for (const part of parts()) {
      expect(releaseTag(part, RELEASE_TEST_VERSION)).toBe(`${part}-v${RELEASE_TEST_VERSION}`)
      expect(releaseTagMessage(part, RELEASE_TEST_VERSION)).toBe(
        `${RELEASE_PACKAGE_NAMES[part]} ${RELEASE_TEST_VERSION}${RELEASE_TAG_LANGUAGES[part]}`,
      )
    }
  })

  test('a crate is found in the index of crates.io by the folders its name makes', () => {
    for (const [name, prefix] of Object.entries(RELEASE_TEST_CRATES)) {
      expect(releaseCratePrefix(name)).toBe(prefix)
    }
  })
})
