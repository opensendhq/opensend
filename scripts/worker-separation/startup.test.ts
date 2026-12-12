import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { bundleBinary, bundleEnv, compareBundles } from '@/worker-separation/bundle'
import {
  SEPARATION_API_WORKER,
  SEPARATION_BUNDLE_TIMEOUT_MS,
  SEPARATION_FIXTURE_PREFIX,
  SEPARATION_FIXTURE_RULES,
  SEPARATION_MODULE_TYPES,
  SEPARATION_RULE_NAMES,
  SEPARATION_SOURCE_MAP_BROKEN,
  SEPARATION_SOURCE_MAP_LOOKUPS,
  SEPARATION_SOURCE_MAP_SAMPLE,
  SEPARATION_SOURCE_PLACE_MAP,
  SEPARATION_SOURCE_PLACE_OUT,
  SEPARATION_SOURCE_PLACE_ROOT,
  SEPARATION_SOURCE_PLACES,
  SEPARATION_START_RESULT_SAMPLE,
  SEPARATION_START_RESULT_TEXT,
  SEPARATION_START_RESULT_UNREAD,
  SEPARATION_START_SAMPLE_LATE,
  SEPARATION_START_SAMPLE_MODULE,
  SEPARATION_START_SAMPLE_NO_MINIFLARE,
  SEPARATION_START_SAMPLE_NO_MODULE,
  SEPARATION_START_SAMPLE_SPINS,
  SEPARATION_START_SAMPLE_STARTS,
  SEPARATION_START_SAMPLE_TIMEOUT_MS,
  SEPARATION_START_TIMEOUT_MS,
  SEPARATION_STARTUP_FILE_DETAIL,
  SEPARATION_STARTUP_PACKAGE_DETAIL,
  SEPARATION_STARTUP_PROBLEM_LINE,
  SEPARATION_STARTUP_SAMPLES,
  SEPARATION_STARTUP_THROWING_FILE,
  SEPARATION_STARTUP_THROWING_PACKAGE,
  SEPARATION_WRANGLER_BINARY,
} from '@/worker-separation/constants'
import { realOf } from '@/worker-separation/files'
import { buildFixture, removeFixtures } from '@/worker-separation/fixture'
import { formatProblem } from '@/worker-separation/report'
import { checkSeparation } from '@/worker-separation/separation'
import { originalPosition, sourcePlace } from '@/worker-separation/source-map'
import {
  parseStartResult,
  runStart,
  startRequest,
  startsFor,
  startupOf,
  startWorker,
} from '@/worker-separation/startup'
import type {
  SeparationFixtureCase,
  SeparationReport,
  SeparationStartModule,
  SeparationWorker,
} from '@/worker-separation/types'

const roots: string[] = []
afterAll(() => removeFixtures(roots))

const scratch = (): string => {
  const folder = realOf(mkdtempSync(join(tmpdir(), SEPARATION_FIXTURE_PREFIX)))
  roots.push(folder)
  return folder
}

const walked = (fixture: SeparationFixtureCase | null): SeparationReport =>
  checkSeparation(buildFixture(fixture, roots), SEPARATION_FIXTURE_RULES)

const apiOf = (report: SeparationReport): SeparationWorker => {
  const worker = report.workers.find((entry) => entry.name === SEPARATION_API_WORKER)
  if (!worker) throw new Error(`${SEPARATION_API_WORKER} was not walked`)
  return worker
}

const moduleIn = (folder: string, text: string): SeparationStartModule[] => {
  const path = join(folder, SEPARATION_START_SAMPLE_MODULE)
  writeFileSync(path, text)
  return [{ type: SEPARATION_MODULE_TYPES.ES_MODULE, path }]
}

describe('a frame of the bundle, read back through its source map', () => {
  test('gives the file, the line and the column each place came from, and nothing where nothing maps', () => {
    for (const lookup of SEPARATION_SOURCE_MAP_LOOKUPS) {
      const position = originalPosition(SEPARATION_SOURCE_MAP_SAMPLE, lookup.line, lookup.column)
      expect({ ...lookup, position }).toEqual(lookup)
    }
    expect(originalPosition(SEPARATION_SOURCE_MAP_BROKEN, 1, 1)).toBeNull()
  })

  test('names a file of a package by its path in the package, a file of the repository by its path there, and nothing else', () => {
    const base = scratch()
    const out = join(base, SEPARATION_SOURCE_PLACE_OUT)
    const map = { ...SEPARATION_SOURCE_MAP_SAMPLE, sourceRoot: out }
    for (const sample of SEPARATION_SOURCE_PLACES) {
      const place = sourcePlace(map, join(out, SEPARATION_SOURCE_PLACE_MAP), sample.source, join(base, SEPARATION_SOURCE_PLACE_ROOT))
      expect({ ...sample, place }).toEqual(sample)
    }
  })
})

describe('the answer of the runtime', () => {
  test('is the last line its runner printed, with the logs it can read', () => {
    expect(parseStartResult(SEPARATION_START_RESULT_TEXT)).toEqual(SEPARATION_START_RESULT_SAMPLE)
    for (const text of SEPARATION_START_RESULT_UNREAD) expect({ text, result: parseStartResult(text) }).toEqual({ text, result: null })
  })

  test('becomes the first line of the error the Worker threw, or of what kept it from starting', () => {
    const folder = scratch()
    expect(SEPARATION_STARTUP_SAMPLES).toHaveLength(6)
    for (const sample of SEPARATION_STARTUP_SAMPLES) {
      const startup = startupOf(sample.result, folder, folder)
      expect({ name: sample.name, started: startup.started, detail: startup.detail }).toEqual({
        name: sample.name,
        started: sample.result.started,
        detail: sample.detail,
      })
    }
  })
})

describe('the runner, on Node, with the Miniflare that sits beside wrangler and no binding', () => {
  const report = walked(null)
  const api = apiOf(report)
  const binary = bundleBinary(api.config.folder) ?? ''

  test(
    'starts a module that starts',
    async () => {
      const folder = scratch()
      const request = startRequest(api, binary, moduleIn(folder, SEPARATION_START_SAMPLE_STARTS), folder, SEPARATION_START_TIMEOUT_MS)
      const result = await runStart(request, bundleEnv(process.env))
      expect(result).toMatchObject({ started: true, failure: '' })
      expect(startupOf(result, folder, report.root)).toEqual({ started: true, detail: '', ms: result.ms })
    },
    SEPARATION_BUNDLE_TIMEOUT_MS,
  )

  test(
    'stops a module that never finishes starting, and says how long it waited',
    async () => {
      const folder = scratch()
      const modules = moduleIn(folder, SEPARATION_START_SAMPLE_SPINS)
      const request = startRequest(api, binary, modules, folder, SEPARATION_START_SAMPLE_TIMEOUT_MS)
      const result = await runStart(request, bundleEnv(process.env))
      expect(startupOf(result, folder, report.root)).toMatchObject({ started: false, detail: SEPARATION_START_SAMPLE_LATE })
    },
    SEPARATION_BUNDLE_TIMEOUT_MS,
  )

  test(
    'says so when no Miniflare is installed beside wrangler, rather than passing',
    async () => {
      const folder = scratch()
      const missing = join(scratch(), ...SEPARATION_WRANGLER_BINARY)
      const request = startRequest(api, missing, moduleIn(folder, SEPARATION_START_SAMPLE_STARTS), folder, SEPARATION_START_TIMEOUT_MS)
      const result = await runStart(request, bundleEnv(process.env))
      expect(startupOf(result, folder, report.root)).toMatchObject({
        started: false,
        detail: SEPARATION_START_SAMPLE_NO_MINIFLARE,
      })
    },
    SEPARATION_BUNDLE_TIMEOUT_MS,
  )

  test('says so when the build names no main module', async () => {
    const folder = scratch()
    const starts = startsFor(report.root, SEPARATION_START_TIMEOUT_MS)
    const startup = await startWorker(api, binary, folder, { inputs: {} }, starts, bundleEnv(process.env))
    expect(startup).toEqual({ started: false, detail: SEPARATION_START_SAMPLE_NO_MODULE, ms: 0 })
  })
})

describe('the full check starts each Worker it built, after the build and before its folder is removed', () => {
  test(
    'and reports nothing for a Worker that starts',
    async () => {
      const report = walked(null)
      const comparison = await compareBundles({ ...report, workers: [apiOf(report)] })
      expect(comparison.problems).toEqual([])
      expect(comparison.bundles[0]?.startup?.started).toBe(true)
    },
    SEPARATION_BUNDLE_TIMEOUT_MS,
  )

  test(
    `and reports ${SEPARATION_STARTUP_THROWING_PACKAGE.name}, with the error and the first frame, in that package`,
    async () => {
      const report = walked(SEPARATION_STARTUP_THROWING_PACKAGE)
      expect(report.problems).toEqual([])
      const comparison = await compareBundles({ ...report, workers: [apiOf(report)] })
      expect(comparison.bundles[0]?.compared).toBe(true)
      expect(comparison.bundles[0]?.startup?.started).toBe(false)
      expect(comparison.problems.map((problem) => problem.rule)).toEqual([SEPARATION_RULE_NAMES.STARTUP])
      expect(comparison.problems[0]?.detail).toBe(SEPARATION_STARTUP_PACKAGE_DETAIL)
      expect(comparison.problems.map(formatProblem)[0]).toStartWith(SEPARATION_STARTUP_PROBLEM_LINE)
    },
    SEPARATION_BUNDLE_TIMEOUT_MS,
  )

  test(
    `and reports ${SEPARATION_STARTUP_THROWING_FILE.name}, with the first frame in the repository`,
    async () => {
      const report = walked(SEPARATION_STARTUP_THROWING_FILE)
      expect(report.problems).toEqual([])
      const comparison = await compareBundles({ ...report, workers: [apiOf(report)] })
      expect(comparison.problems.map((problem) => problem.rule)).toEqual([SEPARATION_RULE_NAMES.STARTUP])
      expect(comparison.problems[0]?.detail).toBe(SEPARATION_STARTUP_FILE_DETAIL)
    },
    SEPARATION_BUNDLE_TIMEOUT_MS,
  )
})
