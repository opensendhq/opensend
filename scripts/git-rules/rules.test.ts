import { describe, expect, test } from 'bun:test'

import {
  GIT_RULES_TEST_AI_CREDITS,
  GIT_RULES_TEST_BAD_BRANCHES,
  GIT_RULES_TEST_BAD_SUBJECTS,
  GIT_RULES_TEST_DOCUMENTED,
  GIT_RULES_TEST_FORK_REMOTES,
  GIT_RULES_TEST_GENERATED_SUBJECTS,
  GIT_RULES_TEST_GOOD_BRANCHES,
  GIT_RULES_TEST_GOOD_SUBJECTS,
  GIT_RULES_TEST_MESSAGE,
  GIT_RULES_TEST_MESSAGE_SUBJECT,
  GIT_RULES_TEST_OWN_REMOTES,
  GIT_RULES_TEST_PEOPLE_MESSAGES,
  GIT_RULES_TEST_UNDOCUMENTED,
} from '@/git-rules/constants'
import {
  branchAllowed,
  creditsAi,
  docsRefusal,
  firstLineOf,
  ownRepository,
  subjectAllowed,
  undocumentedCode,
} from '@/git-rules/rules'

describe('commit subjects', () => {
  test('conventional subjects pass', () => {
    for (const subject of GIT_RULES_TEST_GOOD_SUBJECTS) {
      expect({ subject, allowed: subjectAllowed(subject) }).toEqual({ subject, allowed: true })
    }
  })

  test('anything else is refused', () => {
    for (const subject of GIT_RULES_TEST_BAD_SUBJECTS) {
      expect({ subject, allowed: subjectAllowed(subject) }).toEqual({ subject, allowed: false })
    }
  })

  test('the merge and revert subjects git writes itself pass', () => {
    for (const subject of GIT_RULES_TEST_GENERATED_SUBJECTS) {
      expect({ subject, allowed: subjectAllowed(subject) }).toEqual({ subject, allowed: true })
    }
  })

  test('the subject is the first line that is not a comment', () => {
    expect(firstLineOf(GIT_RULES_TEST_MESSAGE)).toBe(GIT_RULES_TEST_MESSAGE_SUBJECT)
  })
})

describe('branch names', () => {
  test('main passes, and so does a branch the owner asked for by name', () => {
    for (const name of GIT_RULES_TEST_GOOD_BRANCHES) {
      expect({ name, allowed: branchAllowed(name) }).toEqual({ name, allowed: true })
    }
  })

  test('every other branch is refused', () => {
    for (const name of GIT_RULES_TEST_BAD_BRANCHES) {
      expect({ name, allowed: branchAllowed(name) }).toEqual({ name, allowed: false })
    }
  })

  test('the rule holds in the organization\'s own repositories and in a clone with no remote', () => {
    for (const url of GIT_RULES_TEST_OWN_REMOTES) {
      expect({ url, own: ownRepository(url) }).toEqual({ url, own: true })
    }
  })

  test('a fork is somebody else\'s, and its branches are free', () => {
    for (const url of GIT_RULES_TEST_FORK_REMOTES) {
      expect({ url, own: ownRepository(url) }).toEqual({ url, own: false })
    }
  })
})

describe('credits', () => {
  test('a message that credits an AI tool is refused', () => {
    for (const message of GIT_RULES_TEST_AI_CREDITS) {
      expect({ message, credits: creditsAi(message) }).toEqual({ message, credits: true })
    }
  })

  test('people, a mention of the model and template comments pass', () => {
    for (const message of GIT_RULES_TEST_PEOPLE_MESSAGES) {
      expect({ message, credits: creditsAi(message) }).toEqual({ message, credits: false })
    }
  })
})

describe('documentation', () => {
  test('code with no documentation and no reason is refused, and the refusal names it', () => {
    for (const change of GIT_RULES_TEST_UNDOCUMENTED) {
      const code = undocumentedCode(change.files, change.message)
      expect({ change, refused: code.length > 0 }).toEqual({ change, refused: true })
      expect(docsRefusal(code)).toContain(code[0] ?? '')
      expect(docsRefusal(code)).toContain('AGENTS.md, rule 16')
    }
  })

  test('code with documentation, a reason, tests, copy alone and what git writes itself pass', () => {
    for (const change of GIT_RULES_TEST_DOCUMENTED) {
      expect({ change, code: undocumentedCode(change.files, change.message) }).toEqual({ change, code: [] })
    }
  })
})
