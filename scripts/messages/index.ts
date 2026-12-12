import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { bareEnglish, catalogKeys, unusedKeys } from '@/messages/check'
import {
  MESSAGES_CATALOG_PATH,
  MESSAGES_COPY_ROOTS,
  MESSAGES_GIT_FILES,
  MESSAGES_GIT_OUTPUT_LIMIT,
  MESSAGES_GIT_TOPLEVEL,
  MESSAGES_JSX_FILE,
  MESSAGES_SKIPPED_FILE,
  MESSAGES_SOURCE_FILE,
} from '@/messages/constants'
import type { MessagesCatalog } from '@/messages/types'

const git = (args: string[], cwd: string): string =>
  execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: MESSAGES_GIT_OUTPUT_LIMIT })

const root = git(MESSAGES_GIT_TOPLEVEL, process.cwd()).trim()
const read = (path: string): string => readFileSync(join(root, path), 'utf8')

const sources = git(MESSAGES_GIT_FILES, root)
  .split('\n')
  .filter(
    (path) =>
      MESSAGES_SOURCE_FILE.test(path) &&
      !MESSAGES_SKIPPED_FILE.test(path) &&
      existsSync(join(root, path)),
  )

const catalog = JSON.parse(read(MESSAGES_CATALOG_PATH)) as MessagesCatalog
const unused = unusedKeys(catalogKeys(catalog), sources.map(read))

const findings = sources
  .filter(
    (path) => MESSAGES_JSX_FILE.test(path) && MESSAGES_COPY_ROOTS.some((dir) => path.startsWith(dir)),
  )
  .flatMap((path) => bareEnglish({ path, text: read(path) }))

for (const key of unused) {
  console.log(`${key} is in ${MESSAGES_CATALOG_PATH} and no code reads it`)
}
for (const finding of findings) {
  const where = finding.name ? `${finding.kind} ${finding.name}` : finding.kind
  console.log(`${finding.file}:${finding.line} ${where}: ${finding.text}`)
}
console.log(
  `messages: ${catalogKeys(catalog).length} keys, ${unused.length} read nowhere; ` +
    `${findings.length} bare English in ${MESSAGES_COPY_ROOTS.join(', ')}`,
)
if (unused.length > 0 || findings.length > 0) {
  console.log('Every string a person reads is a message key (AGENTS.md rule 7): move it to en.json,')
  console.log('or remove a key nothing reads.')
  process.exit(1)
}
