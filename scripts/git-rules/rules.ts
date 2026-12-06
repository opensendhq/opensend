import {
  GIT_AI_CREDIT,
  GIT_CHANGE_TYPES,
  GIT_COMMENT_LINE,
  GIT_COMMIT_EXAMPLES,
  GIT_COMMIT_SUBJECT,
  GIT_GENERATED_SUBJECT,
  GIT_MAIN_BRANCH,
  GIT_RULES_SOURCE,
} from '@/git-rules/constants'

export const firstLineOf = (message: string): string =>
  message
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line !== '' && !GIT_COMMENT_LINE.test(line)) ?? ''

export const creditsAi = (message: string): boolean =>
  GIT_AI_CREDIT.test(
    message
      .split('\n')
      .filter((line) => !GIT_COMMENT_LINE.test(line))
      .join('\n'),
  )

export const subjectAllowed = (subject: string): boolean =>
  GIT_COMMIT_SUBJECT.test(subject) || GIT_GENERATED_SUBJECT.test(subject)

export const branchAllowed = (name: string): boolean => name === GIT_MAIN_BRANCH

export const subjectRefusal = (subject: string): string =>
  [
    `"${subject}" is not a conventional commit subject.`,
    `Start it with a type, an optional lowercase scope in brackets and a colon. Types: ${GIT_CHANGE_TYPES.join(', ')}.`,
    `For example ${GIT_COMMIT_EXAMPLES}. See ${GIT_RULES_SOURCE}.`,
  ].join('\n')

export const branchRefusal = (name: string): string =>
  [
    `"${name}" is not ${GIT_MAIN_BRANCH}. This repository has one branch: everyone commits on ${GIT_MAIN_BRANCH} and pushes ${GIT_MAIN_BRANCH}, and no other branch is created.`,
    `Go back with: git switch ${GIT_MAIN_BRANCH}, then bring your commits over with git cherry-pick <commit>. See ${GIT_RULES_SOURCE}.`,
  ].join('\n')
