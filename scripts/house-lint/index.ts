import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { relative, resolve } from 'node:path'

import { HOOK_TOOLS } from '@/comments/constants'
import type { HookEdit, HookInput } from '@/comments/types'
import {
  AS_CONST_ADVICE,
  AS_CONST_PATTERN,
  GIT_TOPLEVEL_ARGUMENTS,
  HOUSE_LINT_ADVICE,
  LINTED_EXTENSION,
  OXLINT_PACKAGE,
} from '@/house-lint/constants'

function repositoryPath(root: string, filePath: string) {
  const absolute = resolve(root, filePath)
  return relative(root, existsSync(absolute) ? realpathSync.native(absolute) : absolute)
}

function asConstCount(text?: string) {
  return text?.match(AS_CONST_PATTERN)?.length ?? 0
}

function committedSource(root: string, path: string) {
  const result = spawnSync('git', ['show', `HEAD:${path}`], { cwd: root, encoding: 'utf8' })
  return result.status === 0 ? result.stdout : ''
}

function addedAsConst(root: string, path: string, input: HookInput) {
  const tool = input.tool_input ?? {}
  if (input.tool_name === 'Write') {
    return asConstCount(tool.content) - asConstCount(committedSource(root, path))
  }
  const edits: HookEdit[] = input.tool_name === 'MultiEdit' ? (tool.edits ?? []) : [tool]
  return edits.reduce(
    (total, edit) => total + asConstCount(edit.new_string) - asConstCount(edit.old_string),
    0,
  )
}

function runHook(root: string) {
  const input = JSON.parse(readFileSync(0, 'utf8')) as HookInput
  const filePath = input.tool_input?.file_path
  if (!filePath || !HOOK_TOOLS.includes(input.tool_name ?? '')) return 0
  const path = repositoryPath(root, filePath)
  if (path.startsWith('..') || !LINTED_EXTENSION.test(path) || !existsSync(resolve(root, path))) return 0
  const reports: string[] = []
  if (addedAsConst(root, path, input) > 0) reports.push(`${path}: ${AS_CONST_ADVICE}`)
  const result = spawnSync('bunx', [OXLINT_PACKAGE, '--deny-warnings', path], {
    cwd: root,
    encoding: 'utf8',
  })
  if (result.status !== 0 && !result.error) {
    const findings = `${result.stdout ?? ''}${result.stderr ?? ''}`
      .split('\n')
      .filter((line) => line.startsWith(path + ':'))
    if (findings.length) reports.push(`${findings.join('\n')}\n\n${HOUSE_LINT_ADVICE}`)
  }
  if (reports.length === 0) return 0
  console.error(reports.join('\n\n'))
  return 2
}

const root = realpathSync.native(
  execFileSync('git', GIT_TOPLEVEL_ARGUMENTS, {
    cwd: process.env.CLAUDE_PROJECT_DIR ?? process.cwd(),
    encoding: 'utf8',
  }).trim(),
)

process.exit(runHook(root))
