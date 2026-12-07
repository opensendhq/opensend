import { parseArgs } from 'node:util'

import {
  SMOKE_CLI_OPTIONS,
  SMOKE_HELP,
  SMOKE_LABEL,
  SMOKE_LINE_BREAK,
  SMOKE_MESSAGES,
  SMOKE_TARGETS,
  smokeHeading,
} from '@/admin-smoke/constants'
import { liveSmokeDeps, runSmoke, smokeSummary } from '@/admin-smoke/smoke'

const say = (line: string): void => {
  process.stdout.write(`${line}${SMOKE_LINE_BREAK}`)
}

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error))

const helpWanted = (): boolean => {
  try {
    return parseArgs({ options: SMOKE_CLI_OPTIONS, allowPositionals: false }).values.help === true
  } catch (error) {
    process.stderr.write(`${SMOKE_LABEL}: ${messageOf(error)}${SMOKE_LINE_BREAK}${SMOKE_HELP}${SMOKE_LINE_BREAK}`)
    return process.exit(1)
  }
}

if (helpWanted()) {
  say(SMOKE_HELP)
  process.exit(0)
}

try {
  say(smokeHeading(SMOKE_TARGETS))
  const run = await runSmoke(SMOKE_TARGETS, liveSmokeDeps(say), Date.now())
  say(`${SMOKE_LABEL}: ${smokeSummary(run)}`)
  process.exit(run.ok ? 0 : 1)
} catch (error) {
  process.stderr.write(`${SMOKE_LABEL}: ${SMOKE_MESSAGES.CRASHED}: ${messageOf(error)}${SMOKE_LINE_BREAK}`)
  process.exit(1)
}
