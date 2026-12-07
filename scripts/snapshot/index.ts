import { resolve } from 'node:path'
import { parseArgs } from 'node:util'

import {
  SNAPSHOT_CLI_OPTIONS,
  SNAPSHOT_EXIT_REFUSED,
  SNAPSHOT_NEXT,
  SNAPSHOT_OWNER_DECIDES,
  SNAPSHOT_PUSHED,
  SNAPSHOT_USAGE,
  snapshotSubject,
} from '@/snapshot/constants'
import { snapshotFolder, takeSnapshot } from '@/snapshot/snapshot'
import type { SnapshotCandidate } from '@/snapshot/types'

const { positionals, values } = parseArgs({ options: SNAPSHOT_CLI_OPTIONS, allowPositionals: true })

const listed = (entries: SnapshotCandidate[]): string[] =>
  entries.map((entry) => `  ${entry.path}: ${entry.why}`)

if (values.help) {
  console.log(
    [...SNAPSHOT_USAGE, '', 'The paths the owner decides about:', ...listed(SNAPSHOT_OWNER_DECIDES)].join('\n'),
  )
  process.exit(0)
}

const given = values.include
const include = Array.isArray(given) ? given.filter((path) => typeof path === 'string') : []
const result = takeSnapshot({
  root: resolve(import.meta.dir, '../..'),
  commit: positionals[0] ?? SNAPSHOT_PUSHED,
  pushed: SNAPSHOT_PUSHED,
  out: typeof values.out === 'string' ? values.out : snapshotFolder(),
  include,
})

if (!result.done) {
  console.error([result.problem, ...result.secrets.map((file) => `  ${file}`)].join('\n'))
  process.exit(SNAPSHOT_EXIT_REFUSED)
}

console.log(
  [
    `The source of ${result.commit} is in ${result.out}: ${result.files} files.`,
    '',
    'Left out:',
    ...listed(result.left),
    ...(result.kept.length > 0 ? ['', 'Taken because you asked:', ...listed(result.kept)] : []),
    '',
    `A subject for the commit there: ${snapshotSubject(result)}`,
    '',
    ...SNAPSHOT_NEXT,
  ].join('\n'),
)
