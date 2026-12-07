import { resolve } from 'node:path'
import { parseArgs } from 'node:util'

import {
  SEPARATION_CLI_OPTIONS,
  SEPARATION_LABEL,
  SEPARATION_LINE_BREAK,
  SEPARATION_MESSAGES,
  SEPARATION_RULES,
} from '@/worker-separation/constants'
import { runSeparation } from '@/worker-separation/separation'
import type { SeparationOptions } from '@/worker-separation/types'

const fail = (lines: string[]): never => {
  for (const line of lines) process.stderr.write(`${line}${SEPARATION_LINE_BREAK}`)
  process.exit(1)
}

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error))

const optionsOf = (): SeparationOptions => {
  try {
    const { values } = parseArgs({ options: SEPARATION_CLI_OPTIONS, allowPositionals: false })
    return {
      root: typeof values.root === 'string' ? resolve(values.root) : resolve(import.meta.dir, '..', '..'),
      static: values.static === true,
      list: values.list === true,
    }
  } catch (error) {
    return fail([`${SEPARATION_LABEL}: ${messageOf(error)}`, SEPARATION_MESSAGES.USAGE])
  }
}

try {
  const run = await runSeparation(optionsOf(), SEPARATION_RULES)
  if (run.code !== 0) fail(run.lines)
  for (const line of run.lines) process.stdout.write(`${line}${SEPARATION_LINE_BREAK}`)
} catch (error) {
  fail([`${SEPARATION_LABEL}: ${SEPARATION_MESSAGES.CRASHED}: ${messageOf(error)}`])
}
