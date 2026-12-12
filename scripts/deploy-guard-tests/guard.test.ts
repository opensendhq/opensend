import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'

import {
  DEPLOY_GUARD_ALLOWED,
  DEPLOY_GUARD_DENY,
  DEPLOY_GUARD_REASON_MARKS,
  DEPLOY_GUARD_REFUSED,
  DEPLOY_GUARD_SCRIPT,
} from '@/deploy-guard-tests/constants'
import type { DeployGuardAnswer } from '@/deploy-guard-tests/types'

const guarded = (command: string): DeployGuardAnswer | null => {
  const done = Bun.spawnSync(['bash', join(import.meta.dir, '..', DEPLOY_GUARD_SCRIPT)], {
    stdin: new TextEncoder().encode(JSON.stringify({ tool_input: { command } })),
    stdout: 'pipe',
    stderr: 'pipe',
  })
  expect({ command, exit: done.exitCode, error: done.stderr.toString() }).toEqual({
    command,
    exit: 0,
    error: '',
  })
  const text = done.stdout.toString().trim()
  return text ? (JSON.parse(text) as DeployGuardAnswer) : null
}

describe('the deploy guard', () => {
  test('refuses every way to deploy or publish, each with its own reason', () => {
    for (const { command, reason } of DEPLOY_GUARD_REFUSED) {
      const output = guarded(command)?.hookSpecificOutput
      expect({ command, decision: output?.permissionDecision }).toEqual({
        command,
        decision: DEPLOY_GUARD_DENY,
      })
      expect({ command, reason: output?.permissionDecisionReason }).toEqual({
        command,
        reason: expect.stringContaining(DEPLOY_GUARD_REASON_MARKS[reason]),
      })
    }
  })

  test('lets building, packing, testing and the release check through', () => {
    for (const command of DEPLOY_GUARD_ALLOWED) {
      expect({ command, answer: guarded(command) }).toEqual({ command, answer: null })
    }
  })
})
