import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import {
  GIT_AI_CREDIT_REFUSAL,
  GIT_BRANCH_REF_PREFIX,
  GIT_FIELD_SEPARATOR,
  GIT_LIST_SEPARATOR,
  GIT_OUTPUT_LIMIT,
  GIT_RECORD_SEPARATOR,
  GIT_RULE_ARGUMENTS,
  GIT_RULE_MODES,
  GIT_RULES_CLI_OPTIONS,
  GIT_RULES_USAGE,
} from '@/git-rules/constants'
import {
  branchAllowed,
  branchRefusal,
  creditsAi,
  docsRefusal,
  firstLineOf,
  ownRepository,
  subjectAllowed,
  subjectRefusal,
  undocumentedCode,
} from '@/git-rules/rules'

const { positionals, values } = parseArgs({
  options: GIT_RULES_CLI_OPTIONS,
  allowPositionals: true,
})

const git = (args: string[]): string => {
  const result = spawnSync('git', args, {
    cwd: process.cwd(),
    encoding: 'utf8',
    maxBuffer: GIT_OUTPUT_LIMIT,
  })
  return result.status === 0 ? result.stdout.trim() : ''
}

const listOf = (value: unknown): string[] =>
  String(value ?? '')
    .split(GIT_LIST_SEPARATOR)
    .filter(Boolean)

const refuse = (problems: string[]): void => {
  if (problems.length === 0) return
  console.error(problems.join('\n\n'))
  process.exit(1)
}

const linesOf = (text: string): string[] => text.split('\n').filter(Boolean)

const checkMessage = (file: string): void => {
  const message = readFileSync(file, 'utf8')
  const subject = firstLineOf(message)
  const undocumented = undocumentedCode(linesOf(git(GIT_RULE_ARGUMENTS.STAGED_FILES)), message)
  refuse([
    ...(subjectAllowed(subject) ? [] : [subjectRefusal(subject)]),
    ...(creditsAi(message) ? [GIT_AI_CREDIT_REFUSAL] : []),
    ...(undocumented.length ? [docsRefusal(undocumented)] : []),
  ])
}

const checkBranch = (): void => {
  if (!ownRepository(git(GIT_RULE_ARGUMENTS.ORIGIN_URL))) return
  const branch = git(GIT_RULE_ARGUMENTS.CURRENT_BRANCH)
  refuse(branch === '' || branchAllowed(branch) ? [] : [branchRefusal(branch)])
}

const refProblems = (refs: string[], remote: string): string[] =>
  refs
    .filter(() => ownRepository(remote))
    .filter((ref) => ref.startsWith(GIT_BRANCH_REF_PREFIX))
    .map((ref) => ref.slice(GIT_BRANCH_REF_PREFIX.length))
    .filter((name) => !branchAllowed(name))
    .map(branchRefusal)

const commitProblems = (shas: string[]): string[] => {
  if (shas.length === 0) return []
  const lines = git([...GIT_RULE_ARGUMENTS.NEW_COMMITS, ...shas, ...GIT_RULE_ARGUMENTS.NOT_ON_REMOTE])
  return lines
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [sha, ...words] = line.split(' ')
      return { sha, subject: words.join(' ') }
    })
    .filter((commit) => !subjectAllowed(commit.subject))
    .map((commit) => `${commit.sha}: ${subjectRefusal(commit.subject)}`)
}

const creditProblems = (shas: string[]): string[] => {
  if (shas.length === 0) return []
  return git([...GIT_RULE_ARGUMENTS.NEW_COMMIT_BODIES, ...shas, ...GIT_RULE_ARGUMENTS.NOT_ON_REMOTE])
    .split(GIT_RECORD_SEPARATOR)
    .map((record) => record.trim())
    .filter(Boolean)
    .map((record) => {
      const [sha, ...body] = record.split(GIT_FIELD_SEPARATOR)
      return { sha, body: body.join(GIT_FIELD_SEPARATOR) }
    })
    .filter((commit) => creditsAi(commit.body))
    .map((commit) => `${commit.sha}: ${GIT_AI_CREDIT_REFUSAL}`)
}

const docsProblems = (shas: string[]): string[] => {
  if (shas.length === 0) return []
  return git([...GIT_RULE_ARGUMENTS.NEW_COMMIT_BODIES, ...shas, ...GIT_RULE_ARGUMENTS.NOT_ON_REMOTE])
    .split(GIT_RECORD_SEPARATOR)
    .map((record) => record.trim())
    .filter(Boolean)
    .flatMap((record) => {
      const [sha = '', ...body] = record.split(GIT_FIELD_SEPARATOR)
      const files = linesOf(git([...GIT_RULE_ARGUMENTS.COMMIT_FILES, sha]))
      const undocumented = undocumentedCode(files, body.join(GIT_FIELD_SEPARATOR))
      return undocumented.length ? [`${sha}: ${docsRefusal(undocumented)}`] : []
    })
}

const checkPush = (): void =>
  refuse([
    ...refProblems(listOf(values.refs), String(values.remote ?? '')),
    ...commitProblems(listOf(values.shas)),
    ...creditProblems(listOf(values.shas)),
    ...docsProblems(listOf(values.shas)),
  ])

const [mode, target] = positionals

if (mode === GIT_RULE_MODES.COMMIT_MSG) checkMessage(target ?? '')
else if (mode === GIT_RULE_MODES.BRANCH) checkBranch()
else if (mode === GIT_RULE_MODES.PUSH) checkPush()
else refuse([GIT_RULES_USAGE])
