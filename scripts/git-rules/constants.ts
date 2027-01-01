import type { ParseArgsOptionsConfig } from 'node:util'

import type { GitDocsCase, GitRuleArguments, GitRuleModes } from '@/git-rules/types'

export const GIT_RULE_MODES: GitRuleModes = {
  COMMIT_MSG: 'commit-msg',
  BRANCH: 'branch',
  PUSH: 'push',
}

export const GIT_MAIN_BRANCH: string = 'main'

export const GIT_OWNER_BRANCHES: string[] = []

export const GIT_BRANCH_REF_PREFIX: string = 'refs/heads/'

export const GIT_REMOTE_OWNER: RegExp = /github\.com[:/]+([^/]+)\//i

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
  ORIGIN_URL: ['remote', 'get-url', 'origin'],
  NEW_COMMITS: ['log', '--no-merges', '--format=%h %s'],
  NEW_COMMIT_BODIES: ['log', '--no-merges', '--format=%h%x00%B%x1e'],
  NOT_ON_REMOTE: ['--not', '--remotes'],
  STAGED_FILES: ['diff', '--cached', '--name-only', '--diff-filter=ACMRD'],
  COMMIT_FILES: ['diff-tree', '--no-commit-id', '--name-only', '-r', '--root'],
}

export const GIT_CODE_FILE: RegExp =
  /(\.(ts|tsx|mts|cts|js|jsx|mjs|cjs|sql|py|rb|go|php|java|cs|rs|gemspec|rake)|(^|\/)Rakefile)$/

export const GIT_NOT_CODE: RegExp =
  /(^|\/)(test|tests|testing|testdata|__tests__)\/|\.(test|spec)\.[a-z]+$|_test\.go$|\.generated\.|\/paraglide\/|\.d\.ts$/

export const GIT_DOCS_FILES: RegExp[] = [
  /^docs\//,
  /^(AGENTS|CLAUDE)\.md$/,
  /(^|\/)README\.md$/,
  /^packages\/app\/constants\/(docs-(pages|guides|dns|bounce)|site-changelog)-[^/]+\.ts$/,
  /^packages\/app\/constants\/docs-heads\.ts$/,
  /^packages\/app\/constants\/site-(privacy|terms)\.ts$/,
]

export const GIT_DOCS_TRAILER: RegExp = /^docs:(\s+\S+){3,}\s*$/im

export const GIT_DOCS_SHOWN: number = 8

export const GIT_DOCS_REFUSAL: string[] = [
  'This commit changes code and no documentation.',
  'Every change is documented in the commit that makes it (AGENTS.md, rule 16): the page of docs/ for the part it touches, the public docs pages and the changelog when a customer sees it, and the privacy policy or the terms when what is kept, shared or promised changes.',
  'Add that documentation, or, when no page says anything this change makes untrue, say why in a line of the message:',
  '  Docs: none, <the reason in a few words>',
]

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
  remote: { type: 'string', default: '' },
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

export const GIT_RULES_TEST_GOOD_BRANCHES: string[] = [GIT_MAIN_BRANCH, ...GIT_OWNER_BRANCHES]

export const GIT_RULES_TEST_BAD_BRANCHES: string[] = [
  'feat/booking-analytics',
  'fix/mcp-parameter-types',
  'chore/release-1-0-2',
  'Main',
  'main-2',
  'openemail',
  'openemail-integration',
  'openemail-integration-2',
  'feat/openemail-integration',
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

export const GIT_RULES_TEST_UNDOCUMENTED: GitDocsCase[] = [
  { files: ['apps/api/src/lib/dashboard/visits.ts'], message: 'feat: keep more of a visit\n' },
  {
    files: ['apps/api/src/lib/dashboard/visits.ts', 'apps/api/test/dashboard-visits.test.ts'],
    message: 'fix: a visit\n\nDocs: none\n',
  },
  { files: ['packages/app/lib/activity-tracker.ts', 'packages/messages/messages/en.json'], message: 'feat: track\n' },
  { files: ['scripts/git-rules/rules.ts'], message: 'feat: a rule\n\n# Docs: none, it is a comment line here\n' },
  { files: ['sdks/go/client.go'], message: 'feat(go): a client\n' },
  { files: ['sdks/php/src/Client.php'], message: 'feat(php): a client\n' },
  { files: ['sdks/java/src/main/java/sh/opensend/OpenSend.java'], message: 'feat(java): a client\n' },
  { files: ['sdks/dotnet/src/OpenSend/OpenSendClient.cs'], message: 'feat(dotnet): a client\n' },
  { files: ['sdks/rust/src/client.rs'], message: 'feat(rust): a client\n' },
  { files: ['sdks/ruby/opensend-sdk.gemspec', 'sdks/ruby/Rakefile'], message: 'build(ruby): a gem\n' },
]

export const GIT_RULES_TEST_DOCUMENTED: GitDocsCase[] = [
  { files: ['apps/api/src/lib/dashboard/visits.ts', 'docs/dashboard.md'], message: 'feat: keep more of a visit\n' },
  { files: ['apps/admin/components/admin-activity.tsx', 'docs/admin.md'], message: 'feat(admin): an activity page\n' },
  { files: ['packages/app/constants/docs-pages-sending.ts'], message: 'docs: a guide\n' },
  { files: ['packages/app/constants/docs-dns-godaddy.ts'], message: 'docs: a step at a provider\n' },
  {
    files: ['packages/app/constants/docs-bounce-smtp-550-5-7-26.ts'],
    message: 'docs: a cause of a bounce\n',
  },
  { files: ['packages/app/constants/docs-heads.ts'], message: 'docs: the title of a guide\n' },
  { files: ['apps/api/src/lib/dashboard/visits.ts', 'AGENTS.md'], message: 'feat: a rule\n' },
  {
    files: ['apps/api/src/lib/dashboard/visits.ts'],
    message: 'fix: a typo in a log line\n\nDocs: none, only a log line changed\n',
  },
  { files: ['apps/api/test/dashboard-visits.test.ts', 'apps/api/src/testing/admin-world.ts'], message: 'test: more\n' },
  { files: ['sdks/go/client_test.go', 'sdks/go/testdata/e2e/main.go', 'sdks/go/go.mod'], message: 'test(go): more\n' },
  { files: ['sdks/php/tests/test_client.php', 'sdks/php/composer.json'], message: 'test(php): more\n' },
  {
    files: ['sdks/java/src/test/java/sh/opensend/ClientTest.java', 'sdks/java/pom.xml'],
    message: 'test(java): more\n',
  },
  {
    files: ['sdks/dotnet/tests/OpenSend.Tests/ClientTests.cs', 'sdks/dotnet/src/OpenSend/OpenSend.csproj'],
    message: 'test(dotnet): more\n',
  },
  {
    files: ['sdks/rust/src/tests/client.rs', 'sdks/rust/testdata/e2e/main.rs', 'sdks/rust/Cargo.toml'],
    message: 'test(rust): more\n',
  },
  { files: ['packages/messages/messages/en.json', 'apps/web/public/share/docs.png'], message: 'fix: copy\n' },
  { files: ['apps/api/src/lib/dashboard/visits.ts'], message: 'Revert "feat: keep more of a visit"\n' },
  { files: [], message: 'chore: an empty commit\n' },
]

export const GIT_RULES_TEST_OWN_REMOTES: string[] = [
  'https://github.com/opensendhq/opensend.git',
  'git@github.com:opensendhq/opensend.git',
  'https://github.com/OpensendHQ/os',
  'ssh://git@github.com/opensendhq/opensend.git',
  '',
]

export const GIT_RULES_TEST_FORK_REMOTES: string[] = [
  'https://github.com/someone/opensend.git',
  'git@github.com:someone/opensend.git',
  'https://github.com/opensendhq-fork/opensend.git',
]
