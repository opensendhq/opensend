import { describe, expect, test } from 'bun:test'

import {
  GIT_RULES_TEST_AI_CREDITS,
  GIT_RULES_TEST_BAD_BRANCHES,
  GIT_RULES_TEST_BAD_SUBJECTS,
  GIT_RULES_TEST_GENERATED_SUBJECTS,
  GIT_RULES_TEST_GOOD_BRANCHES,
  GIT_RULES_TEST_GOOD_SUBJECTS,
  GIT_RULES_TEST_MESSAGE,
  GIT_RULES_TEST_MESSAGE_SUBJECT,
  GIT_RULES_TEST_PEOPLE_MESSAGES,
} from '@/git-rules/constants'
import { branchAllowed, creditsAi, firstLineOf, subjectAllowed } from '@/git-rules/rules'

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
  test('main passes', () => {
    for (const name of GIT_RULES_TEST_GOOD_BRANCHES) {
      expect({ name, allowed: branchAllowed(name) }).toEqual({ name, allowed: true })
    }
  })

  test('every other branch is refused', () => {
    for (const name of GIT_RULES_TEST_BAD_BRANCHES) {
      expect({ name, allowed: branchAllowed(name) }).toEqual({ name, allowed: false })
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
