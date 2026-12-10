import { afterAll, describe, expect, test } from 'bun:test'
import { mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

import { filesFromGit, findWorkerConfigs, repositoryFiles } from '@/worker-separation/configs'
import {
  SEPARATION_BUNDLE_ARGS,
  SEPARATION_CASE_DEFAULT_CONFIG,
  SEPARATION_CASE_GIT,
  SEPARATION_CASES_CONFIGS,
  SEPARATION_CASES_RULES,
  SEPARATION_CASES_SCRIPTS,
  SEPARATION_FIXTURE_RULES,
  SEPARATION_GIT_ADD,
  SEPARATION_GIT_DELETED,
  SEPARATION_GIT_FOLDER,
  SEPARATION_GIT_FOUND,
  SEPARATION_GIT_INIT,
  SEPARATION_GIT_LIST,
  SEPARATION_GIT_VARIABLE,
  SEPARATION_PINNED,
  SEPARATION_RULES,
  SEPARATION_SCRIPT_SAMPLES,
  SEPARATION_UNREAD_KEYS,
  SEPARATION_WALK_FOUND,
} from '@/worker-separation/constants'
import { idOf } from '@/worker-separation/files'
import { buildFixture, removeFixtures, runGit } from '@/worker-separation/fixture'
import { scriptCommands } from '@/worker-separation/scripts'
import { checkSeparation, sharedListProblems } from '@/worker-separation/separation'
import type {
  SeparationFixtureCase,
  SeparationProblem,
  SeparationRuleSet,
} from '@/worker-separation/types'

const roots: string[] = []
afterAll(() => removeFixtures(roots))

const byPlace = (one: SeparationProblem, other: SeparationProblem): number =>
  `${one.rule} ${one.worker} ${one.file} ${one.detail}`.localeCompare(
    `${other.rule} ${other.worker} ${other.file} ${other.detail}`,
  )

const problemsOf = (fixture: SeparationFixtureCase | null, rules: SeparationRuleSet): SeparationProblem[] => {
  const report = checkSeparation(buildFixture(fixture, roots), rules)
  return [...report.problems, ...sharedListProblems(report, null, rules)].sort(byPlace)
}

const found = (root: string): string[] =>
  findWorkerConfigs(repositoryFiles(root)).map((path) => idOf(path, root))

const repository = (tracked: boolean): string => {
  const root = buildFixture(SEPARATION_CASE_GIT, roots)
  if (tracked) runGit(root, [SEPARATION_GIT_INIT, SEPARATION_GIT_ADD])
  if (tracked) rmSync(join(root, SEPARATION_GIT_DELETED))
  return root
}

describe('the search for wrangler configs', () => {
  test('asks git in a work tree: a config counts wherever it lies, tracked or new, and not when git ignores it, when it is deleted or under node_modules', () => {
    expect(found(repository(true))).toEqual(SEPARATION_GIT_FOUND)
  })

  test('asks git about the folder itself, whatever repository the GIT_ variables of a hook name', () => {
    const root = repository(true)
    process.env[SEPARATION_GIT_VARIABLE] = join(root, SEPARATION_GIT_DELETED)
    try {
      expect(found(root)).toEqual(SEPARATION_GIT_FOUND)
    } finally {
      delete process.env[SEPARATION_GIT_VARIABLE]
    }
  })

  test('walks the folder when it is no work tree, and skips node_modules and hidden folders', () => {
    const root = repository(false)
    expect(filesFromGit(root)).toBeNull()
    expect(found(root)).toEqual(SEPARATION_WALK_FOUND)
  })

  test('walks the folder when git cannot answer, as in a work tree whose .git folder is empty', () => {
    const root = repository(false)
    mkdirSync(join(root, SEPARATION_GIT_FOLDER))
    expect(filesFromGit(root)).toBeNull()
    expect(found(root)).toEqual(SEPARATION_WALK_FOUND)
  })
})

describe('a wrangler config the check cannot stand on fails:', () => {
  for (const fixture of SEPARATION_CASES_CONFIGS) {
    test(fixture.name, () => {
      expect(fixture.expected.length).toBeGreaterThan(0)
      expect(problemsOf(fixture, SEPARATION_FIXTURE_RULES)).toEqual([...fixture.expected].sort(byPlace))
    })
  }

  test('the keys it refuses are these nine', () => {
    expect(SEPARATION_UNREAD_KEYS.map((entry) => entry.key)).toHaveLength(9)
    expect(new Set(SEPARATION_CASES_CONFIGS.map((fixture) => fixture.name)).size).toBe(
      SEPARATION_CASES_CONFIGS.length,
    )
  })
})

describe('the scripts that ship a Worker', () => {
  for (const fixture of SEPARATION_CASES_SCRIPTS) {
    test(`fail on ${fixture.name}`, () => {
      expect(fixture.expected.length).toBeGreaterThan(0)
      expect(problemsOf(fixture, SEPARATION_FIXTURE_RULES)).toEqual([...fixture.expected].sort(byPlace))
    })
  }

  test(SEPARATION_CASE_DEFAULT_CONFIG.name, () => {
    expect(problemsOf(SEPARATION_CASE_DEFAULT_CONFIG, SEPARATION_FIXTURE_RULES)).toEqual([])
  })

  test('are read word by word: the config, what else the command carries, and whether it ships', () => {
    expect(SEPARATION_SCRIPT_SAMPLES).toHaveLength(5)
    for (const sample of SEPARATION_SCRIPT_SAMPLES) {
      expect(scriptCommands(sample.script)).toEqual(sample.commands)
    }
  })
})

describe('the shared lists and the floors', () => {
  for (const entry of SEPARATION_CASES_RULES) {
    test(`fail on ${entry.name}`, () => {
      expect(entry.expected.length).toBeGreaterThan(0)
      expect(problemsOf(null, entry.rules)).toEqual([...entry.expected].sort(byPlace))
    })
  }
})

describe('what the check is told to expect is written out a second time', () => {
  test('the five Workers, the two of the admin, every shared file and the arguments of git and of the build', () => {
    expect(SEPARATION_RULES.expected).toEqual(SEPARATION_PINNED.expected)
    expect(SEPARATION_RULES.admin).toEqual(SEPARATION_PINNED.admin)
    expect(SEPARATION_RULES.sharedWithProduct.map((entry) => entry.file)).toEqual(
      SEPARATION_PINNED.sharedWithProduct,
    )
    expect(SEPARATION_RULES.sharedWithAdmin.map((entry) => entry.file)).toEqual(
      SEPARATION_PINNED.sharedWithAdmin,
    )
    expect(SEPARATION_GIT_LIST).toEqual(SEPARATION_PINNED.gitList)
    expect(SEPARATION_BUNDLE_ARGS).toEqual(SEPARATION_PINNED.bundleArgs)
  })

  test('every Worker has a floor of files and of a count', () => {
    expect(SEPARATION_RULES.floors.map((floor) => floor.worker).sort()).toEqual(
      [...SEPARATION_PINNED.expected].sort(),
    )
    for (const floor of SEPARATION_RULES.floors) {
      expect(floor.files.length).toBeGreaterThan(0)
      expect(floor.least).toBeGreaterThan(0)
    }
  })
})
