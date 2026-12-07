import { APP_NAME } from '@api/constants/app-config'
import { PRODUCT_REPOSITORY_URL, PRODUCT_SLUG } from '@api/constants/product-config'
import type { ParseArgsConfig } from 'node:util'

import type {
  SnapshotCandidate,
  SnapshotProblems,
  SnapshotResult,
  SnapshotVersion,
  SnapshotVersionSource,
} from '@/snapshot/types'

export const SNAPSHOT_PUSHED: string = 'origin/main'

export const SNAPSHOT_FOLDER_PREFIX: string = `${PRODUCT_SLUG}-snapshot-`

export const SNAPSHOT_ALWAYS_OUT: SnapshotCandidate[] = [
  {
    path: '.claude',
    why: "The settings, hooks and notes of coding agents on the owner's machine.",
  },
]

export const SNAPSHOT_OWNER_DECIDES: SnapshotCandidate[] = [
  {
    path: 'packages/sdk',
    why: `A copy of the source of the ${APP_NAME} SDK. Whether it may be published under this repository's licence is the owner's to confirm, and the API does not build without it.`,
  },
  {
    path: 'AGENTS.md',
    why: "The instructions for coding agents, with the owner's quoted decisions and the names of his accounts and tokens.",
  },
  {
    path: 'CLAUDE.md',
    why: 'The same instructions for one tool, with the rules of the deploy guard.',
  },
  {
    path: 'docs/dashboard.md',
    why: "How every part works, with internal operations detail: where the values live, what was set up at the hosts and what is still the owner's.",
  },
  {
    path: 'docs/design-system.md',
    why: "How the look is built, with the owner's quoted feedback.",
  },
]

export const SNAPSHOT_SECRET_NAMES: RegExp =
  /(^|\/)(\.env(\..+)?|\.dev\.vars|\.npm(?:rc)|id_(rsa|ed25519|ecdsa)|[^/]+\.(pem|p12|pfx|key))$/i

export const SNAPSHOT_VERSIONS: SnapshotVersionSource[] = [
  { name: 'SDK', file: 'packages/opensend/constants/client.ts', constant: 'OPENSEND_VERSION' },
  { name: 'CLI', file: 'packages/cli/constants/cli.ts', constant: 'CLI_VERSION' },
  { name: 'API', file: 'apps/api/src/constants/dashboard.ts', constant: 'DASHBOARD_API_VERSION' },
  { name: 'server', file: 'apps/server/src/constants/server.ts', constant: 'SERVER_VERSION' },
]

export const snapshotVersionPattern = (constant: string): RegExp =>
  new RegExp(`export const ${constant}: string = '([^']+)'`)

export const SNAPSHOT_CLI_OPTIONS: NonNullable<ParseArgsConfig['options']> = {
  include: { type: 'string', multiple: true },
  out: { type: 'string' },
  help: { type: 'boolean' },
}

export const SNAPSHOT_USAGE: string[] = [
  'bun scripts/snapshot/index.ts [commit] [--out <folder>] [--include <path>]...',
  '',
  `Writes the source of a pushed commit into a folder outside this checkout, for ${PRODUCT_REPOSITORY_URL}.`,
  'It takes what git tracks at that commit and nothing else, and it pushes nothing.',
  '',
  '  commit              the commit to take, pushed already. Without one: what the remote has',
  '  --out <folder>      where to write it. Without one: a new folder in the temp folder',
  '  --include <path>    takes one of the paths the owner decides about, once for each',
]

export const SNAPSHOT_PROBLEMS: SnapshotProblems = {
  unknown: 'That commit is not in this repository.',
  unpushed:
    'That commit is not on the remote yet. A snapshot is made from what was pushed, so push first.',
  inside: 'The folder is inside this checkout. Write the snapshot somewhere else.',
  taken: 'The folder exists and is not empty. Name a new one, or empty it first.',
  include: (path) =>
    `"${path}" is not one of the paths the owner decides about. Those are listed with --help.`,
  export: 'git could not write the files of that commit.',
  secrets:
    'The commit tracks files that look like secrets, listed below. Nothing was kept. Remove them from the repository first.',
}

export const SNAPSHOT_COMMIT_LENGTH: number = 9

export const SNAPSHOT_TAR: string = 'tar'

export const SNAPSHOT_EXIT_REFUSED: number = 1

export const snapshotSubject = (result: SnapshotResult): string =>
  `chore(release): source of ${result.commit.slice(0, SNAPSHOT_COMMIT_LENGTH)} (${result.versions
    .map((entry) => `${entry.name} ${entry.version}`)
    .join(', ')})`

export const SNAPSHOT_NEXT: string[] = [
  "What is next, and it is the owner's:",
  '  1. Read the lists above. A path that was left out goes in with --include <path>.',
  `  2. Copy the folder over a clone of ${PRODUCT_REPOSITORY_URL}, keeping its .git folder.`,
  '     The README, the licence, the security page and .github come from this source too.',
  '  3. Look at the diff there, commit it under the subject above, and push.',
]

export const SNAPSHOT_TEST_PREFIX: string = 'snapshot-test-'

export const SNAPSHOT_TEST_GIT: string[] = [
  '-c',
  'user.name=Test',
  '-c',
  'user.email=test@example.com',
  '-c',
  'core.hooksPath=/dev/null',
]

export const SNAPSHOT_TEST_FILES: Record<string, string> = {
  'README.md': '# The product\n',
  LICENSE: 'MIT\n',
  '.claude/settings.json': '{}\n',
  'AGENTS.md': 'The owner said so.\n',
  'CLAUDE.md': 'See AGENTS.md.\n',
  'docs/dashboard.md': 'How it works, inside.\n',
  'docs/design-system.md': 'How it looks, inside.\n',
  'docs/house-rules.md': 'The history of a rule.\n',
  'packages/sdk/index.ts': 'export const copied = true\n',
  'packages/opensend/constants/client.ts': "export const OPENSEND_VERSION: string = '1.2.0'\n",
  'packages/cli/constants/cli.ts': "export const CLI_VERSION: string = '1.2.0'\n",
  'apps/api/src/constants/dashboard.ts': "export const DASHBOARD_API_VERSION: string = '1.2.0'\n",
  'apps/server/src/constants/server.ts': "export const SERVER_VERSION: string = '0.1.0'\n",
  'apps/api/src/index.ts': 'export const api = true\n',
}

export const SNAPSHOT_TEST_TAKEN: number = 8

export const SNAPSHOT_TEST_LEFT: string[] = [
  '.claude',
  'packages/sdk',
  'AGENTS.md',
  'CLAUDE.md',
  'docs/dashboard.md',
  'docs/design-system.md',
]

export const SNAPSHOT_TEST_GONE: string[] = [...SNAPSHOT_TEST_LEFT, 'untracked.txt', '.git']

export const SNAPSHOT_TEST_VERSIONS: SnapshotVersion[] = [
  { name: 'SDK', version: '1.2.0' },
  { name: 'CLI', version: '1.2.0' },
  { name: 'API', version: '1.2.0' },
  { name: 'server', version: '0.1.0' },
]

export const SNAPSHOT_TEST_VERSION_LINE: string = 'SDK 1.2.0, CLI 1.2.0, API 1.2.0, server 0.1.0'

export const SNAPSHOT_TEST_INCLUDED: string[] = ['packages/sdk', 'AGENTS.md']

export const SNAPSHOT_TEST_STRANGER: string = '.claude'

export const SNAPSHOT_TEST_NEXT: Record<string, string> = {
  'apps/api/src/next.ts': 'export const next = true\n',
}

export const SNAPSHOT_TEST_SECRETS: Record<string, string> = {
  'apps/api/.env': 'TOKEN=abc\n',
  'apps/server/deploy/tls.pem': 'a key\n',
}

export const SNAPSHOT_TEST_KEPT_FILE: string = 'kept.txt'

export const SNAPSHOT_TEST_KEPT_TEXT: string = 'something of mine\n'
