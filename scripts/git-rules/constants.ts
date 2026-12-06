import type { ParseArgsOptionsConfig } from 'node:util'

import type { GitRuleArguments, GitRuleModes } from '@/git-rules/types'

export const GIT_RULE_MODES: GitRuleModes = {
  COMMIT_MSG: 'commit-msg',
  BRANCH: 'branch',
  PUSH: 'push',
}

export const GIT_MAIN_BRANCH: string = 'main'

export const GIT_BRANCH_REF_PREFIX: string = 'refs/heads/'

export const GIT_CHANGE_TYPES: string[] = [
  'feat',
  'fix',
  'docs',
  'style',
  'refactor',
  'perf',
  'test',
  'build',
  'ci',
  'chore',
  'revert',
]

export const GIT_COMMIT_SUBJECT: RegExp = new RegExp(
  `^(${GIT_CHANGE_TYPES.join('|')})(\\([a-z0-9]+(-[a-z0-9]+)*\\))?!?: \\S`,
)

export const GIT_GENERATED_SUBJECT: RegExp =
  /^(Merge (branch|branches|remote-tracking branch|pull request|commit|tag) |Revert ")/

export const GIT_COMMENT_LINE: RegExp = /^#/

export const GIT_LIST_SEPARATOR: RegExp = /\s+/

export const GIT_OUTPUT_LIMIT: number = 67108864

export const GIT_RULE_ARGUMENTS: GitRuleArguments = {
  CURRENT_BRANCH: ['symbolic-ref', '--short', '-q', 'HEAD'],
  NEW_COMMITS: ['log', '--no-merges', '--format=%h %s'],
  NEW_COMMIT_BODIES: ['log', '--no-merges', '--format=%h%x00%B%x1e'],
  NOT_ON_REMOTE: ['--not', '--remotes'],
}

export const GIT_RECORD_SEPARATOR: string = '\x1e'

export const GIT_FIELD_SEPARATOR: string = '\0'

export const GIT_AI_CREDIT: RegExp =
  /^(co-authored-by:.*\b(claude|anthropic)\b|.*generated with \[?claude code)/im

export const GIT_AI_CREDIT_REFUSAL: string = [
  'This message credits an AI tool. Commits here are the owner\'s alone: no Co-Authored-By line for Claude or Anthropic, and no "Generated with Claude Code".',
  'Take that line out and commit again. See AGENTS.md, rule 14.',
].join('\n')

export const GIT_RULES_CLI_OPTIONS: ParseArgsOptionsConfig = {
  refs: { type: 'string', default: '' },
  shas: { type: 'string', default: '' },
}

export const GIT_COMMIT_EXAMPLES: string =
  '`feat: add booking analytics`, `fix(mcp): give every tool parameter its own type`'

export const GIT_RULES_SOURCE: string = 'AGENTS.md, rule 14'

export const GIT_RULES_USAGE: string =
  'Usage: bun scripts/git-rules/index.ts commit-msg <file> | branch | push --refs <refs> --shas <shas>'

export const GIT_RULES_TEST_GOOD_SUBJECTS: string[] = [
  'feat: add booking analytics',
  'fix(mcp): give every tool parameter its own type',
  'chore(workers): turn on invocation logs for every Worker',
  'refactor!: drop the old routes',
  'docs(agent-kit): explain the release order',
]

export const GIT_RULES_TEST_BAD_SUBJECTS: string[] = [
  '@bfzli - more fixes king',
  'Fix: a capital type',
  'feat add the missing colon',
  'feat:no space after the colon',
  'feature: not a known type',
  'fix(MCP): a capital scope',
  'update stuff',
  '',
]

export const GIT_RULES_TEST_GENERATED_SUBJECTS: string[] = [
  "Merge branch 'feat/booking-analytics' into main",
  "Merge remote-tracking branch 'origin/main'",
  'Merge pull request #12 from nextmailhq/fix/mcp-parameter-types',
  'Revert "feat: add booking analytics"',
]

export const GIT_RULES_TEST_GOOD_BRANCHES: string[] = ['main']

export const GIT_RULES_TEST_BAD_BRANCHES: string[] = [
  'feat/booking-analytics',
  'fix/mcp-parameter-types',
  'chore/release-1-0-2',
  'Main',
  'main-2',
  'Production',
  'More-Fixes',
  'feat/Booking',
  'feature/booking',
  'feat/',
  'feat/two--dashes',
  'fix_thing',
  'feat/a/b',
  'master',
]

export const GIT_RULES_TEST_MESSAGE: string =
  '# Please enter the commit message\n\nfix: keep the subject\n\nThe body can say anything.\n'

export const GIT_RULES_TEST_MESSAGE_SUBJECT: string = 'fix: keep the subject'

export const GIT_RULES_TEST_AI_CREDITS: string[] = [
  'fix: keep the subject\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n',
  'feat: add it\n\nco-authored-by: Claude <noreply@anthropic.com>',
  'docs: say it\n\nGenerated with [Claude Code](https://claude.com/claude-code)\n',
  'chore: tidy\n\nCo-authored-by: Someone <someone@anthropic.com>\n',
]

export const GIT_RULES_TEST_PEOPLE_MESSAGES: string[] = [
  'fix: keep the subject\n\nCo-Authored-By: Ada Lovelace <ada@example.com>\n',
  'feat: talk to the Claude API\n\nThe assistant calls the model.\n',
  '# Co-Authored-By: Claude <noreply@anthropic.com>\nfix: a template comment is not part of the message\n',
]
