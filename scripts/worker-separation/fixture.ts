import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import {
  SEPARATION_ENCODING,
  SEPARATION_FIXTURE_FILES,
  SEPARATION_FIXTURE_LINKS,
  SEPARATION_FIXTURE_PREFIX,
  SEPARATION_FIXTURE_REPOSITORY,
  SEPARATION_GIT,
  SEPARATION_GIT_ENV_PREFIX,
} from '@/worker-separation/constants'
import { realOf } from '@/worker-separation/files'
import type {
  SeparationFixtureCase,
  SeparationFixtureFile,
  SeparationFixtureLink,
} from '@/worker-separation/types'

export const writeTree = (
  base: SeparationFixtureFile[],
  links: SeparationFixtureLink[],
  fixture: SeparationFixtureCase | null,
  roots: string[],
): string => {
  const home = realOf(mkdtempSync(join(tmpdir(), SEPARATION_FIXTURE_PREFIX)))
  const root = join(home, SEPARATION_FIXTURE_REPOSITORY)
  const tree = new Map(base.map((file) => [file.path, file.text]))
  roots.push(home)
  for (const path of fixture?.removed ?? []) tree.delete(path)
  for (const file of fixture?.files ?? []) tree.set(file.path, file.text)
  for (const [path, text] of tree) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  for (const link of [...links, ...(fixture?.links ?? [])]) {
    mkdirSync(dirname(join(root, link.path)), { recursive: true })
    symlinkSync(join(root, link.target), join(root, link.path))
  }
  return root
}

export const buildFixture = (fixture: SeparationFixtureCase | null, roots: string[]): string =>
  writeTree(SEPARATION_FIXTURE_FILES, SEPARATION_FIXTURE_LINKS, fixture, roots)

export const removeFixtures = (roots: string[]): void => {
  for (const root of roots) rmSync(root, { recursive: true, force: true })
}

export const runGit = (root: string, commands: string[][]): void => {
  const env = { ...process.env }
  for (const name of Object.keys(env)) {
    if (name.startsWith(SEPARATION_GIT_ENV_PREFIX)) delete env[name]
  }
  for (const args of commands) {
    const run = spawnSync(SEPARATION_GIT, args, { cwd: root, env, encoding: SEPARATION_ENCODING })
    if (run.status !== 0) throw new Error(`git ${args.join(' ')}: ${run.stderr}`)
  }
}
