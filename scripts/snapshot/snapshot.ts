import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { isAbsolute, join, relative, resolve } from 'node:path'

import {
  SNAPSHOT_ALWAYS_OUT,
  SNAPSHOT_FOLDER_PREFIX,
  SNAPSHOT_OWNER_DECIDES,
  SNAPSHOT_PROBLEMS,
  SNAPSHOT_SECRET_NAMES,
  SNAPSHOT_TAR,
  SNAPSHOT_VERSIONS,
  snapshotVersionPattern,
} from '@/snapshot/constants'
import type {
  SnapshotCandidate,
  SnapshotInput,
  SnapshotResult,
  SnapshotRun,
  SnapshotVersion,
} from '@/snapshot/types'

const git = (root: string, words: string[]): SnapshotRun => {
  const run = spawnSync('git', words, { cwd: root, encoding: 'utf8' })
  return { code: run.status ?? 1, out: (run.stdout ?? '').trim() }
}

const within = (folder: string, path: string): boolean => {
  const from = relative(folder, path)
  return from === '' || (!from.startsWith('..') && !isAbsolute(from))
}

const under = (file: string, candidates: SnapshotCandidate[]): boolean =>
  candidates.some((entry) => file === entry.path || file.startsWith(`${entry.path}/`))

const versionsIn = (out: string): SnapshotVersion[] =>
  SNAPSHOT_VERSIONS.flatMap((source) => {
    const file = join(out, source.file)
    if (!existsSync(file)) return []
    const found = snapshotVersionPattern(source.constant).exec(readFileSync(file, 'utf8'))
    return found?.[1] ? [{ name: source.name, version: found[1] }] : []
  })

export const snapshotFolder = (): string => mkdtempSync(join(tmpdir(), SNAPSHOT_FOLDER_PREFIX))

export const takeSnapshot = (input: SnapshotInput): SnapshotResult => {
  const refused = (problem: string, secrets: string[] = []): SnapshotResult => ({
    done: false,
    problem,
    commit: '',
    out: '',
    files: 0,
    left: [],
    kept: [],
    secrets,
    versions: [],
  })

  const found = git(input.root, ['rev-parse', '--verify', '--quiet', `${input.commit}^{commit}`])
  if (found.code !== 0 || !found.out) return refused(SNAPSHOT_PROBLEMS.unknown)
  const commit = found.out
  if (git(input.root, ['merge-base', '--is-ancestor', commit, input.pushed]).code !== 0) {
    return refused(SNAPSHOT_PROBLEMS.unpushed)
  }
  const stranger = input.include.find(
    (path) => !SNAPSHOT_OWNER_DECIDES.some((entry) => entry.path === path),
  )
  if (stranger !== undefined) return refused(SNAPSHOT_PROBLEMS.include(stranger))
  const out = resolve(input.out)
  if (within(resolve(input.root), out)) return refused(SNAPSHOT_PROBLEMS.inside)
  if (existsSync(out) && readdirSync(out).length > 0) return refused(SNAPSHOT_PROBLEMS.taken)

  const kept = SNAPSHOT_OWNER_DECIDES.filter((entry) => input.include.includes(entry.path))
  const left = [
    ...SNAPSHOT_ALWAYS_OUT,
    ...SNAPSHOT_OWNER_DECIDES.filter((entry) => !input.include.includes(entry.path)),
  ]
  const tracked = git(input.root, ['ls-tree', '-r', '--name-only', commit]).out.split('\n')
  const taken = tracked.filter((file) => file && !under(file, left))
  const secrets = taken.filter((file) => SNAPSHOT_SECRET_NAMES.test(file))
  if (secrets.length > 0) return refused(SNAPSHOT_PROBLEMS.secrets, secrets)

  const packed = join(snapshotFolder(), 'source.tar')
  try {
    mkdirSync(out, { recursive: true })
    const archived = git(input.root, ['archive', '--format=tar', `--output=${packed}`, commit])
    const unpacked = spawnSync(SNAPSHOT_TAR, ['-xf', packed, '-C', out])
    if (archived.code !== 0 || unpacked.status !== 0) return refused(SNAPSHOT_PROBLEMS.export)
  } finally {
    rmSync(resolve(packed, '..'), { recursive: true, force: true })
  }
  for (const entry of left) rmSync(join(out, entry.path), { recursive: true, force: true })

  return {
    done: true,
    problem: '',
    commit,
    out,
    files: taken.length,
    left: left.filter((entry) => tracked.some((file) => under(file, [entry]))),
    kept,
    secrets: [],
    versions: versionsIn(out),
  }
}
