import { afterAll, describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import {
  SEPARATION_BUNDLE_TIMEOUT_MS,
  SEPARATION_CASES_ADMIN_ONLY,
  SEPARATION_ENCODING,
  SEPARATION_LINE_BREAK,
  SEPARATION_MESSAGES,
  SEPARATION_NO_WORKER,
  SEPARATION_PANEL_CONFIG,
  SEPARATION_PANEL_MISSING,
  SEPARATION_RULE_NAMES,
  SEPARATION_TEST_ENTRY,
  SEPARATION_TEST_MANIFEST,
  SEPARATION_TEST_PASSED,
  SEPARATION_TEST_ROOT_FLAG,
  SEPARATION_TEST_SAMPLE_LINE,
  SEPARATION_TEST_SAMPLE_PROBLEM,
  SEPARATION_TEST_SCRIPT,
  SEPARATION_TEST_SCRIPT_NAME,
  SEPARATION_TEST_STATIC_FLAG,
  SEPARATION_TEST_STATIC_SUMMARY,
  SEPARATION_TEST_UNKNOWN_FLAG,
  SEPARATION_TEST_WORKER_LINE,
} from '@/worker-separation/constants'
import { buildFixture, removeFixtures } from '@/worker-separation/fixture'
import { formatProblem } from '@/worker-separation/report'
import type { SeparationManifest, SeparationRun } from '@/worker-separation/types'

const roots: string[] = []
afterAll(() => removeFixtures(roots))

const checkout = resolve(import.meta.dir, '..', '..')

const runEntry = async (args: string[]): Promise<SeparationRun> => {
  const child = Bun.spawn([process.execPath, join(import.meta.dir, SEPARATION_TEST_ENTRY), ...args], {
    cwd: checkout,
    stdin: 'ignore',
    stdout: 'pipe',
    stderr: 'pipe',
  })
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ])
  return {
    code,
    lines: `${stdout}${stderr}`.split(SEPARATION_LINE_BREAK).filter((line) => line !== ''),
  }
}

describe('a problem is one line', () => {
  test('with the rule, the Worker, the file, why, and the imports that lead to it', () => {
    expect(formatProblem(SEPARATION_TEST_SAMPLE_PROBLEM)).toBe(SEPARATION_TEST_SAMPLE_LINE)
  })
})

describe('the entry, run as a process', () => {
  test('exits 1 and says how it is run on an argument it does not know', async () => {
    const run = await runEntry([SEPARATION_TEST_UNKNOWN_FLAG])
    expect(run.lines.at(-1)).toBe(SEPARATION_MESSAGES.USAGE)
    expect(run.code).toBe(1)
  })

  test('exits 1, and does not crash, on a root that is a file', async () => {
    const file = join(buildFixture(null, roots), SEPARATION_TEST_MANIFEST)
    const run = await runEntry([SEPARATION_TEST_STATIC_FLAG, SEPARATION_TEST_ROOT_FLAG, file])
    expect(run.lines[0]).toBe(
      `separation [${SEPARATION_RULE_NAMES.CONFIG}] ${SEPARATION_NO_WORKER}: ${file}: ${SEPARATION_MESSAGES.ROOT}`,
    )
    expect(run.lines.at(-1)).toContain(SEPARATION_MESSAGES.NONE_WALKED)
    expect(run.code).toBe(1)
  })

  test('exits 1 with the line of the crossing on a repository whose product Worker imports the Cloudflare Access check, and says that it did not compare the bundles', async () => {
    const [fixture] = SEPARATION_CASES_ADMIN_ONLY
    const root = buildFixture(fixture, roots)
    const run = await runEntry([SEPARATION_TEST_STATIC_FLAG, SEPARATION_TEST_ROOT_FLAG, root])
    expect(fixture.expected).toHaveLength(1)
    expect(run.lines).toContain(formatProblem(fixture.expected[0]))
    expect(run.lines.at(-1)).toContain(SEPARATION_TEST_STATIC_SUMMARY)
    expect(run.lines.at(-1)).toContain(SEPARATION_MESSAGES.FAILED)
    expect(run.code).toBe(1)
  })
})

describe('the entry on this repository, with no argument', () => {
  test(
    'exits 0 after it compared the walk of every Worker with its bundle; while the admin panel is not in the tree yet, its Worker is the one thing it misses',
    async () => {
      const run = await runEntry([])
      const panel = existsSync(join(checkout, ...SEPARATION_PANEL_CONFIG))
      const problems = run.lines.filter((line) => !SEPARATION_TEST_WORKER_LINE.test(line)).slice(0, -1)
      expect(problems).toEqual(panel ? [] : SEPARATION_PANEL_MISSING.map(formatProblem))
      expect(run.lines.filter((line) => SEPARATION_TEST_WORKER_LINE.test(line))).toHaveLength(panel ? 5 : 4)
      expect(run.lines.at(-1)).not.toContain(SEPARATION_TEST_STATIC_SUMMARY)
      if (panel) expect(run.lines.at(-1)).toMatch(SEPARATION_TEST_PASSED)
      expect(run.code).toBe(panel ? 0 : 1)
    },
    SEPARATION_BUNDLE_TIMEOUT_MS,
  )

  test('runs as a script of the root package.json', () => {
    const manifest = JSON.parse(
      readFileSync(join(checkout, SEPARATION_TEST_MANIFEST), SEPARATION_ENCODING),
    ) as SeparationManifest
    expect(manifest.scripts?.[SEPARATION_TEST_SCRIPT_NAME]).toBe(SEPARATION_TEST_SCRIPT)
  })
})
