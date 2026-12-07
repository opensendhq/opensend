import { afterAll, describe, expect, test } from 'bun:test'
import { dirname } from 'node:path'

import {
  SEPARATION_CASE_OTHER_CASE,
  SEPARATION_CASE_TYPE_IMPORT,
  SEPARATION_CASES_ADMIN_ONLY,
  SEPARATION_CASES_PRODUCT_ONLY,
  SEPARATION_CASES_TOOL_ONLY,
  SEPARATION_FIXTURE_HOME,
  SEPARATION_FIXTURE_RULES,
  SEPARATION_FIXTURE_WALKED,
  SEPARATION_RULE_SAMPLES,
  SEPARATION_RULES,
  SEPARATION_SIDES,
} from '@/worker-separation/constants'
import { buildFixture, removeFixtures } from '@/worker-separation/fixture'
import { matchRule, scopeFor, toolScope, walkedIds } from '@/worker-separation/rules'
import { checkSeparation } from '@/worker-separation/separation'
import type {
  SeparationFixtureCase,
  SeparationProblem,
  SeparationRuleSample,
  SeparationSide,
} from '@/worker-separation/types'

const roots: string[] = []
afterAll(() => removeFixtures(roots))

const byPlace = (one: SeparationProblem, other: SeparationProblem): number =>
  `${one.rule} ${one.worker} ${one.file} ${one.detail}`.localeCompare(
    `${other.rule} ${other.worker} ${other.file} ${other.detail}`,
  )

const problemsOf = (fixture: SeparationFixtureCase | null): SeparationProblem[] => {
  const root = buildFixture(fixture, roots)
  const home = dirname(root)
  return checkSeparation(root, SEPARATION_FIXTURE_RULES)
    .problems.map((problem) => ({
      ...problem,
      file: problem.file.replaceAll(home, SEPARATION_FIXTURE_HOME),
      chain: problem.chain.replaceAll(home, SEPARATION_FIXTURE_HOME),
    }))
    .sort(byPlace)
}

describe('the walk of a repository that keeps its Workers apart', () => {
  test('finds no problem and reaches the files each Worker must reach', () => {
    const root = buildFixture(null, roots)
    const report = checkSeparation(root, SEPARATION_FIXTURE_RULES)
    expect(report.problems).toEqual([])
    expect(
      Object.fromEntries(report.workers.map((worker) => [worker.name, walkedIds(worker, root).length])),
    ).toEqual(SEPARATION_FIXTURE_WALKED)
  })

  test(SEPARATION_CASE_TYPE_IMPORT.name, () => {
    expect(problemsOf(SEPARATION_CASE_TYPE_IMPORT)).toEqual([])
  })
})

describe('a product Worker that reaches admin code fails, with the chain of imports, on', () => {
  for (const fixture of SEPARATION_CASES_ADMIN_ONLY) {
    test(fixture.name, () => {
      expect(fixture.expected.length).toBeGreaterThan(0)
      expect(problemsOf(fixture)).toEqual([...fixture.expected].sort(byPlace))
    })
  }

  test(`${SEPARATION_CASE_OTHER_CASE.name}: as the admin file where the disk ignores case, as a missing file where it does not`, () => {
    const problems = problemsOf(SEPARATION_CASE_OTHER_CASE)
    expect(problems).toHaveLength(1)
    expect(SEPARATION_CASE_OTHER_CASE.expected).toContainEqual(problems[0])
  })
})

describe('an admin Worker that reaches product code on customer data fails, with the chain of imports, on', () => {
  for (const fixture of SEPARATION_CASES_PRODUCT_ONLY) {
    test(fixture.name, () => {
      expect(fixture.expected.length).toBeGreaterThan(0)
      expect(problemsOf(fixture)).toEqual([...fixture.expected].sort(byPlace))
    })
  }
})

describe('a Worker of either side that reaches a tool that runs only on a machine fails, with the chain of imports, on', () => {
  for (const fixture of SEPARATION_CASES_TOOL_ONLY) {
    test(fixture.name, () => {
      expect(fixture.expected.length).toBeGreaterThan(0)
      expect(problemsOf(fixture)).toEqual([...fixture.expected].sort(byPlace))
    })
  }
})

describe('the two rule sets, by the paths they name', () => {
  const forbidden = (id: string, side: SeparationSide): boolean =>
    matchRule(id, scopeFor(side, [], '', SEPARATION_RULES)) !== null
  const sidesOf = (id: string): SeparationRuleSample => ({
    id,
    inProduct: forbidden(id, SEPARATION_SIDES.PRODUCT),
    inAdmin: forbidden(id, SEPARATION_SIDES.ADMIN),
  })

  test('no product Worker may hold an admin file, and an admin Worker may hold every one of them', () => {
    expect(SEPARATION_RULE_SAMPLES.ADMIN.length).toBeGreaterThan(10)
    for (const id of SEPARATION_RULE_SAMPLES.ADMIN) {
      expect(sidesOf(id)).toEqual({ id, inProduct: true, inAdmin: false })
    }
  })

  test('no admin Worker may hold the store, the ports, the sign-in, the schema or the routers of the product', () => {
    expect(SEPARATION_RULE_SAMPLES.PRODUCT.length).toBeGreaterThan(10)
    for (const id of SEPARATION_RULE_SAMPLES.PRODUCT) {
      expect(sidesOf(id)).toEqual({ id, inProduct: false, inAdmin: true })
    }
  })

  test('constants, types and the mail SDK belong to neither side', () => {
    expect(SEPARATION_RULE_SAMPLES.NEITHER.length).toBeGreaterThan(4)
    for (const id of SEPARATION_RULE_SAMPLES.NEITHER) {
      expect(sidesOf(id)).toEqual({ id, inProduct: false, inAdmin: false })
    }
  })

  test('no Worker may hold the admin role tool or a script, and nothing else is a tool', () => {
    const tool = (id: string): boolean => matchRule(id, toolScope(SEPARATION_RULES)) !== null
    expect(SEPARATION_RULE_SAMPLES.TOOL.length).toBeGreaterThan(5)
    for (const id of SEPARATION_RULE_SAMPLES.TOOL) expect({ id, tool: tool(id) }).toEqual({ id, tool: true })
    const others = [
      ...SEPARATION_RULE_SAMPLES.ADMIN.filter((id) => !SEPARATION_RULE_SAMPLES.TOOL.includes(id)),
      ...SEPARATION_RULE_SAMPLES.PRODUCT,
      ...SEPARATION_RULE_SAMPLES.NEITHER,
    ]
    for (const id of others) expect({ id, tool: tool(id) }).toEqual({ id, tool: false })
  })

  test('a file on a shared list is the one exception, and only for the side the list names', () => {
    expect(SEPARATION_RULES.sharedWithAdmin.length).toBeGreaterThan(0)
    for (const { file } of SEPARATION_RULES.sharedWithAdmin) {
      expect(sidesOf(file)).toEqual({ id: file, inProduct: false, inAdmin: false })
      expect(SEPARATION_RULES.productOnly.some((rule) => rule.pattern.test(file))).toBe(true)
    }
    for (const { file } of SEPARATION_RULES.sharedWithProduct) {
      expect(sidesOf(file)).toEqual({ id: file, inProduct: false, inAdmin: false })
      expect(SEPARATION_RULES.adminOnly.some((rule) => rule.pattern.test(file))).toBe(true)
    }
  })
})
