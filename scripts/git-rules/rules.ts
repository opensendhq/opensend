import {
  GIT_AI_CREDIT,
  GIT_CHANGE_TYPES,
  GIT_CODE_FILE,
  GIT_COMMENT_LINE,
  GIT_DOCS_FILES,
  GIT_DOCS_REFUSAL,
  GIT_DOCS_SHOWN,
  GIT_DOCS_TRAILER,
  GIT_NOT_CODE,
  GIT_COMMIT_EXAMPLES,
  GIT_COMMIT_SUBJECT,
  GIT_GENERATED_SUBJECT,
  GIT_MAIN_BRANCH,
  GIT_OWNER_BRANCHES,
  GIT_REMOTE_OWNER,
  GIT_RULES_SOURCE,
} from '@/git-rules/constants'
import { PRODUCT_REPOSITORY_OWNER } from '@api/constants/product-config'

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

export const branchAllowed = (name: string): boolean =>
  name === GIT_MAIN_BRANCH || GIT_OWNER_BRANCHES.includes(name)

export const ownRepository = (url: string): boolean => {
  const owner = GIT_REMOTE_OWNER.exec(url)?.[1]
  return owner === undefined || owner.toLowerCase() === PRODUCT_REPOSITORY_OWNER.toLowerCase()
}

export const subjectRefusal = (subject: string): string =>
  [
    `"${subject}" is not a conventional commit subject.`,
    `Start it with a type, an optional lowercase scope in brackets and a colon. Types: ${GIT_CHANGE_TYPES.join(', ')}.`,
    `For example ${GIT_COMMIT_EXAMPLES}. See ${GIT_RULES_SOURCE}.`,
  ].join('\n')

export const branchRefusal = (name: string): string =>
  [
    `"${name}" is not ${GIT_MAIN_BRANCH}. This repository has one branch: everyone commits on ${GIT_MAIN_BRANCH} and pushes ${GIT_MAIN_BRANCH}, and no other branch is created.`,
    `Go back with: git switch ${GIT_MAIN_BRANCH}, then bring your commits over with git cherry-pick <commit>. To propose a change from outside, fork the repository: branches are free in a fork. See ${GIT_RULES_SOURCE}.`,
  ].join('\n')

const withoutComments = (message: string): string =>
  message
    .split('\n')
    .filter((line) => !GIT_COMMENT_LINE.test(line))
    .join('\n')

export const isCode = (path: string): boolean => GIT_CODE_FILE.test(path) && !GIT_NOT_CODE.test(path)

export const isDocs = (path: string): boolean => GIT_DOCS_FILES.some((pattern) => pattern.test(path))

export const undocumentedCode = (files: string[], message: string): string[] => {
  if (GIT_GENERATED_SUBJECT.test(firstLineOf(message))) return []
  if (files.some(isDocs) || GIT_DOCS_TRAILER.test(withoutComments(message))) return []
  return files.filter(isCode)
}

export const docsRefusal = (code: string[]): string => {
  const shown = code.slice(0, GIT_DOCS_SHOWN).join(', ')
  const more = code.length > GIT_DOCS_SHOWN ? `, and ${code.length - GIT_DOCS_SHOWN} more` : ''
  return [...GIT_DOCS_REFUSAL, `Code in this commit: ${shown}${more}.`].join('\n')
}
