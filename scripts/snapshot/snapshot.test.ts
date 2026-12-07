import { afterEach, describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import {
  SNAPSHOT_COMMIT_LENGTH,
  SNAPSHOT_PROBLEMS,
  SNAPSHOT_TEST_FILES,
  SNAPSHOT_TEST_GIT,
  SNAPSHOT_TEST_GONE,
  SNAPSHOT_TEST_INCLUDED,
  SNAPSHOT_TEST_KEPT_FILE,
  SNAPSHOT_TEST_KEPT_TEXT,
  SNAPSHOT_TEST_LEFT,
  SNAPSHOT_TEST_NEXT,
  SNAPSHOT_TEST_PREFIX,
  SNAPSHOT_TEST_SECRETS,
  SNAPSHOT_TEST_STRANGER,
  SNAPSHOT_TEST_TAKEN,
  SNAPSHOT_TEST_VERSION_LINE,
  SNAPSHOT_TEST_VERSIONS,
  snapshotSubject,
} from '@/snapshot/constants'
import { takeSnapshot } from '@/snapshot/snapshot'
import type { SnapshotTestRepository } from '@/snapshot/types'

const folders: string[] = []

const folder = (): string => {
  const made = mkdtempSync(join(tmpdir(), SNAPSHOT_TEST_PREFIX))
  folders.push(made)
  return made
}

const git = (root: string, ...words: string[]): string => {
  const run = spawnSync('git', [...SNAPSHOT_TEST_GIT, ...words], { cwd: root, encoding: 'utf8' })
  if (run.status !== 0) throw new Error(run.stderr)
  return run.stdout.trim()
}

const written = (root: string, files: Record<string, string>): void => {
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), body)
  }
}

const repository = (): SnapshotTestRepository => {
  const root = folder()
  git(root, 'init', '--quiet', '--initial-branch=main')
  written(root, SNAPSHOT_TEST_FILES)
  git(root, 'add', '--all')
  git(root, 'commit', '--quiet', '-m', 'feat: the first commit')
  git(root, 'branch', 'pushed')
  return { root, first: git(root, 'rev-parse', 'HEAD') }
}

afterEach(() => {
  for (const made of folders.splice(0)) rmSync(made, { recursive: true, force: true })
})

describe('a snapshot of the source', () => {
  test('holds what a pushed commit tracks, without the agent folder and what the owner decides', () => {
    const { root, first } = repository()
    writeFileSync(join(root, 'untracked.txt'), 'never committed\n')
    writeFileSync(join(root, 'README.md'), '# Changed and not committed\n')
    const out = join(folder(), 'source')
    const result = takeSnapshot({ root, commit: 'pushed', pushed: 'pushed', out, include: [] })

    expect(result.problem).toBe('')
    expect(result.done).toBe(true)
    expect(result.commit).toBe(first)
    expect(result.files).toBe(SNAPSHOT_TEST_TAKEN)
    expect(result.left.map((entry) => entry.path)).toEqual(SNAPSHOT_TEST_LEFT)
    expect(result.kept).toEqual([])
    expect(readFileSync(join(out, 'README.md'), 'utf8')).toBe(SNAPSHOT_TEST_FILES['README.md'] ?? '')
    expect(existsSync(join(out, 'docs/house-rules.md'))).toBe(true)
    expect(existsSync(join(out, 'apps/api/src/index.ts'))).toBe(true)
    expect(SNAPSHOT_TEST_GONE.filter((gone) => existsSync(join(out, gone)))).toEqual([])
    expect(result.versions).toEqual(SNAPSHOT_TEST_VERSIONS)
    expect(snapshotSubject(result)).toBe(
      `chore(release): source of ${first.slice(0, SNAPSHOT_COMMIT_LENGTH)} (${SNAPSHOT_TEST_VERSION_LINE})`,
    )
  })

  test('takes a path the owner decides about only when it is named, and no other path', () => {
    const { root } = repository()
    const out = join(folder(), 'source')
    const result = takeSnapshot({
      root,
      commit: 'pushed',
      pushed: 'pushed',
      out,
      include: SNAPSHOT_TEST_INCLUDED,
    })
    expect(result.done).toBe(true)
    expect(result.kept.map((entry) => entry.path)).toEqual(SNAPSHOT_TEST_INCLUDED)
    expect(existsSync(join(out, 'packages/sdk/index.ts'))).toBe(true)
    expect(existsSync(join(out, 'AGENTS.md'))).toBe(true)
    expect(existsSync(join(out, 'CLAUDE.md'))).toBe(false)
    expect(existsSync(join(out, SNAPSHOT_TEST_STRANGER))).toBe(false)

    const other = takeSnapshot({
      root,
      commit: 'pushed',
      pushed: 'pushed',
      out: join(folder(), 'source'),
      include: [SNAPSHOT_TEST_STRANGER],
    })
    expect(other.done).toBe(false)
    expect(other.problem).toBe(SNAPSHOT_PROBLEMS.include(SNAPSHOT_TEST_STRANGER))
  })

  test('is refused for a commit that was not pushed, or that does not exist', () => {
    const { root } = repository()
    written(root, SNAPSHOT_TEST_NEXT)
    git(root, 'add', '--all')
    git(root, 'commit', '--quiet', '-m', 'feat: not pushed yet')
    const out = join(folder(), 'source')
    const ahead = takeSnapshot({ root, commit: 'main', pushed: 'pushed', out, include: [] })
    expect(ahead.done).toBe(false)
    expect(ahead.problem).toBe(SNAPSHOT_PROBLEMS.unpushed)
    expect(existsSync(out)).toBe(false)

    const missing = takeSnapshot({ root, commit: 'no-such-thing', pushed: 'pushed', out, include: [] })
    expect(missing.problem).toBe(SNAPSHOT_PROBLEMS.unknown)
  })

  test('is never written into the checkout or over a folder that holds something', () => {
    const { root } = repository()
    const inside = takeSnapshot({
      root,
      commit: 'pushed',
      pushed: 'pushed',
      out: join(root, 'snapshot'),
      include: [],
    })
    expect(inside.problem).toBe(SNAPSHOT_PROBLEMS.inside)
    expect(existsSync(join(root, 'snapshot'))).toBe(false)

    const full = folder()
    writeFileSync(join(full, SNAPSHOT_TEST_KEPT_FILE), SNAPSHOT_TEST_KEPT_TEXT)
    const taken = takeSnapshot({ root, commit: 'pushed', pushed: 'pushed', out: full, include: [] })
    expect(taken.problem).toBe(SNAPSHOT_PROBLEMS.taken)
    expect(readFileSync(join(full, SNAPSHOT_TEST_KEPT_FILE), 'utf8')).toBe(SNAPSHOT_TEST_KEPT_TEXT)
  })

  test('is refused whole when the commit tracks a file that looks like a secret', () => {
    const { root } = repository()
    written(root, SNAPSHOT_TEST_SECRETS)
    git(root, 'add', '--all', '--force')
    git(root, 'commit', '--quiet', '-m', 'chore: a mistake')
    git(root, 'branch', '--force', 'pushed')
    const out = join(folder(), 'source')
    const result = takeSnapshot({ root, commit: 'pushed', pushed: 'pushed', out, include: [] })
    expect(result.done).toBe(false)
    expect(result.problem).toBe(SNAPSHOT_PROBLEMS.secrets)
    expect(result.secrets).toEqual(Object.keys(SNAPSHOT_TEST_SECRETS))
    expect(existsSync(out)).toBe(false)
  })
})
