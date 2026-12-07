import { afterAll, describe, expect, test } from 'bun:test'
import { dirname } from 'node:path'

import {
  SEPARATION_API_WORKER,
  SEPARATION_CASE_FOLLOWED,
  SEPARATION_CASES_UNFOLLOWED,
  SEPARATION_FIXTURE_AT,
  SEPARATION_FIXTURE_HOME,
  SEPARATION_FIXTURE_RULES,
  SEPARATION_FOLLOWED_PACKAGES,
  SEPARATION_FOLLOWED_REACHED,
  SEPARATION_REQUIRE_MEMBERS,
} from '@/worker-separation/constants'
import { buildFixture, removeFixtures } from '@/worker-separation/fixture'
import { readImports } from '@/worker-separation/imports'
import { walkedIds } from '@/worker-separation/rules'
import { checkSeparation } from '@/worker-separation/separation'
import type { SeparationProblem } from '@/worker-separation/types'

const roots: string[] = []
afterAll(() => removeFixtures(roots))

const byPlace = (one: SeparationProblem, other: SeparationProblem): number =>
  `${one.worker} ${one.file} ${one.detail}`.localeCompare(`${other.worker} ${other.file} ${other.detail}`)

describe('the walk follows', () => {
  const root = buildFixture(SEPARATION_CASE_FOLLOWED, roots)
  const report = checkSeparation(root, SEPARATION_FIXTURE_RULES)
  const worker = report.workers.find((entry) => entry.name === SEPARATION_API_WORKER)

  test('relative paths, index files, a .js ending written for a .ts file, tsconfig paths and baseUrl, # imports, workspace packages by their exports, module and main, a linked folder, export from and import()', () => {
    expect(report.problems).toEqual([])
    expect(worker).toBeDefined()
    if (!worker) return
    expect(walkedIds(worker, root).sort()).toEqual([...SEPARATION_FOLLOWED_REACHED].sort())
  })

  test('npm packages and runtime modules by name, without opening them', () => {
    expect([...(worker?.walk.packages ?? [])].sort()).toEqual(SEPARATION_FOLLOWED_PACKAGES)
  })

  test('nothing a string, a data file or a member named require only seems to import', () => {
    expect(SEPARATION_REQUIRE_MEMBERS).toHaveLength(5)
    for (const source of SEPARATION_REQUIRE_MEMBERS) {
      expect(readImports(SEPARATION_FIXTURE_AT.EXTRA, source)).toEqual([])
    }
  })
})

describe('the walk fails on what it cannot follow:', () => {
  for (const fixture of SEPARATION_CASES_UNFOLLOWED) {
    test(fixture.name, () => {
      const root = buildFixture(fixture, roots)
      const home = dirname(root)
      const problems = checkSeparation(root, SEPARATION_FIXTURE_RULES).problems.map((problem) => ({
        ...problem,
        file: problem.file.replaceAll(home, SEPARATION_FIXTURE_HOME),
        chain: problem.chain.replaceAll(home, SEPARATION_FIXTURE_HOME),
      }))
      expect(fixture.expected.length).toBeGreaterThan(0)
      expect(problems.sort(byPlace)).toEqual([...fixture.expected].sort(byPlace))
    })
  }

  test('the cases are told apart by their names', () => {
    const names = SEPARATION_CASES_UNFOLLOWED.map((fixture) => fixture.name)
    expect(new Set(names).size).toBe(names.length)
    expect(names.length).toBeGreaterThan(15)
  })
})
