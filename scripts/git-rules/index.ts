import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import {
  GIT_BRANCH_REF_PREFIX,
  GIT_LIST_SEPARATOR,
  GIT_OUTPUT_LIMIT,
  GIT_RULE_ARGUMENTS,
  GIT_RULE_MODES,
  GIT_RULES_CLI_OPTIONS,
  GIT_RULES_USAGE,
} from '@/git-rules/constants'
import {
  branchAllowed,
  branchRefusal,
  firstLineOf,
  subjectAllowed,
  subjectRefusal,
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

const checkMessage = (file: string): void => {
  const subject = firstLineOf(readFileSync(file, 'utf8'))
  refuse(subjectAllowed(subject) ? [] : [subjectRefusal(subject)])
}

const checkBranch = (): void => {
  const branch = git(GIT_RULE_ARGUMENTS.CURRENT_BRANCH)
  refuse(branch === '' || branchAllowed(branch) ? [] : [branchRefusal(branch)])
}

const refProblems = (refs: string[]): string[] =>
  refs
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

const checkPush = (): void =>
  refuse([...refProblems(listOf(values.refs)), ...commitProblems(listOf(values.shas))])

const [mode, target] = positionals

if (mode === GIT_RULE_MODES.COMMIT_MSG) checkMessage(target ?? '')
else if (mode === GIT_RULE_MODES.BRANCH) checkBranch()
else if (mode === GIT_RULE_MODES.PUSH) checkPush()
else refuse([GIT_RULES_USAGE])
