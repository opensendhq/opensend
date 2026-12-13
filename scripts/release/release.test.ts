import { describe, expect, test } from 'bun:test'

import { RELEASE_NPM_PARTS, RELEASE_ONLY, releaseWanted } from '@/release/constants'
import type { ReleaseOnly } from '@/release/types'

const parts = (): ReleaseOnly[] => Object.values(RELEASE_ONLY) as ReleaseOnly[]

describe('what a release run takes', () => {
  test('a check with no name takes every package', () => {
    expect(parts().filter((name) => !releaseWanted(name, null, false))).toEqual([])
  })

  test('a run that publishes with no name takes the npm packages alone, so it needs no other language', () => {
    const taken = parts().filter((name) => releaseWanted(name, null, true))
    expect([...taken].sort()).toEqual([...RELEASE_NPM_PARTS].sort())
    expect(taken).toContain(RELEASE_ONLY.SDK)
    expect(taken).toContain(RELEASE_ONLY.CLI)
    expect(taken).toContain(RELEASE_ONLY.SERVER)
    expect(taken).not.toContain(RELEASE_ONLY.JAVA)
    expect(taken).not.toContain(RELEASE_ONLY.DOTNET)
    expect(taken).not.toContain(RELEASE_ONLY.RUST)
    expect(taken).not.toContain(RELEASE_ONLY.PYTHON)
  })

  test('a name takes that package alone, whether the run publishes or not', () => {
    for (const name of parts()) {
      expect(parts().filter((each) => releaseWanted(each, name, false))).toEqual([name])
      expect(parts().filter((each) => releaseWanted(each, name, true))).toEqual([name])
    }
  })
})
