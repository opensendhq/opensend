import { afterAll, describe, expect, test } from 'bun:test'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  buildCommand,
  buildWorker,
  bundleArgs,
  bundleBinary,
  bundleEnv,
  bundleProblems,
  comparedFiles,
  compareBundles,
  outputTail,
  readMetafile,
} from '@/worker-separation/bundle'
import {
  SEPARATION_API_WORKER,
  SEPARATION_BUNDLE_ARGS,
  SEPARATION_BUNDLE_METAFILE,
  SEPARATION_BUNDLE_METAFILES,
  SEPARATION_BUNDLE_SAMPLE_ARGS,
  SEPARATION_BUNDLE_SAMPLE_ASSETS,
  SEPARATION_BUNDLE_SAMPLE_ENV,
  SEPARATION_BUNDLE_SAMPLE_FOLDER,
  SEPARATION_BUNDLE_SCRUBBED_ENV,
  SEPARATION_BUNDLE_TIMEOUT_MS,
  SEPARATION_BUNDLE_UNIT_ADRIFT,
  SEPARATION_BUNDLE_UNIT_CASE,
  SEPARATION_BUNDLE_UNIT_HELD,
  SEPARATION_BUNDLE_UNIT_LINES,
  SEPARATION_BUNDLE_UNIT_METAFILE,
  SEPARATION_BUNDLE_UNIT_TAIL,
  SEPARATION_BUNDLE_UNIT_UNBUILT,
  SEPARATION_BUNDLE_UNIT_UNBUILT_DETAIL,
  SEPARATION_CASE_UNBUILT,
  SEPARATION_CASES_BUNDLE,
  SEPARATION_DRY_RUN,
  SEPARATION_FIXTURE_AT,
  SEPARATION_FIXTURE_RULES,
  SEPARATION_FIXTURE_WALKED,
  SEPARATION_MESSAGES,
  SEPARATION_NODE,
  SEPARATION_RULE_NAMES,
  SEPARATION_START_TIMEOUT_MS,
  SEPARATION_WEB_WORKER,
} from '@/worker-separation/constants'
import { idOf } from '@/worker-separation/files'
import { buildFixture, removeFixtures } from '@/worker-separation/fixture'
import { checkSeparation, runSeparation } from '@/worker-separation/separation'
import { startsFor } from '@/worker-separation/startup'
import type {
  SeparationFixtureCase,
  SeparationProblem,
  SeparationReport,
  SeparationWorker,
} from '@/worker-separation/types'

const roots: string[] = []
afterAll(() => removeFixtures(roots))

const byPlace = (one: SeparationProblem, other: SeparationProblem): number =>
  `${one.file} ${one.detail}`.localeCompare(`${other.file} ${other.detail}`)

const workerOf = (report: SeparationReport, name: string): SeparationWorker => {
  const worker = report.workers.find((entry) => entry.name === name)
  if (!worker) throw new Error(`${name} was not walked`)
  return worker
}

const walked = (fixture: SeparationFixtureCase | null): SeparationReport =>
  checkSeparation(buildFixture(fixture, roots), SEPARATION_FIXTURE_RULES)

describe('the build the check compares its walks with', () => {
  const report = walked(null)
  const api = workerOf(report, SEPARATION_API_WORKER)
  const web = workerOf(report, SEPARATION_WEB_WORKER)

  test('is a dry run whatever config it builds: its arguments come from one list', () => {
    expect(SEPARATION_BUNDLE_ARGS).toContain(SEPARATION_DRY_RUN)
    expect(bundleArgs(api.config, SEPARATION_BUNDLE_SAMPLE_FOLDER)).toEqual(SEPARATION_BUNDLE_SAMPLE_ARGS)
    expect(bundleArgs(web.config, SEPARATION_BUNDLE_SAMPLE_FOLDER)).toContain(SEPARATION_DRY_RUN)
  })

  test('hands a Worker with static files an empty folder of its own in place of the built site', () => {
    expect(bundleArgs(web.config, SEPARATION_BUNDLE_SAMPLE_FOLDER).slice(-2)).toEqual(
      SEPARATION_BUNDLE_SAMPLE_ASSETS,
    )
    expect(bundleArgs(api.config, SEPARATION_BUNDLE_SAMPLE_FOLDER)).not.toContain(
      SEPARATION_BUNDLE_SAMPLE_ASSETS[0],
    )
  })

  test('has no command to start when its arguments do not hold --dry-run', () => {
    const binary = join(report.root, SEPARATION_BUNDLE_METAFILE)
    const command = buildCommand(binary, SEPARATION_BUNDLE_SAMPLE_ARGS)
    expect(command?.slice(1)).toEqual([SEPARATION_NODE, binary, ...SEPARATION_BUNDLE_SAMPLE_ARGS])
    expect(
      buildCommand(
        binary,
        SEPARATION_BUNDLE_SAMPLE_ARGS.filter((arg) => arg !== SEPARATION_DRY_RUN),
      ),
    ).toBeNull()
  })

  test('carries no Cloudflare credential of the machine, only a token that is none', () => {
    expect(bundleEnv(SEPARATION_BUNDLE_SAMPLE_ENV)).toEqual(SEPARATION_BUNDLE_SCRUBBED_ENV)
  })

  test('uses the wrangler of this checkout for a folder that has none, and is not started without one', async () => {
    expect(bundleBinary(api.config.folder)).not.toBeNull()
    const build = await buildWorker(api, null, startsFor(report.root, SEPARATION_START_TIMEOUT_MS))
    expect(build).toEqual({
      code: null,
      output: SEPARATION_MESSAGES.BUNDLE_NO_WRANGLER,
      metafile: null,
      startup: null,
    })
  })

  test('gives no metafile when the file is missing or holds no list of inputs', () => {
    const file = join(report.root, SEPARATION_BUNDLE_METAFILE)
    expect(readMetafile(file)).toBeNull()
    expect(SEPARATION_BUNDLE_METAFILES).toHaveLength(6)
    for (const text of SEPARATION_BUNDLE_METAFILES) {
      writeFileSync(file, text)
      expect({ text, metafile: readMetafile(file) }).toEqual({ text, metafile: null })
    }
  })
})

describe('the comparison of a bundle with the walk', () => {
  const report = walked(SEPARATION_BUNDLE_UNIT_CASE)
  const api = workerOf(report, SEPARATION_API_WORKER)
  const problemsOf = (metafile: typeof SEPARATION_BUNDLE_UNIT_METAFILE): SeparationProblem[] =>
    bundleProblems(api, { code: 0, output: '', metafile, startup: null }, report.root)

  test('reports a file of the repository the bundle holds and the walk never reached, and no package, no file outside and no file that is gone', () => {
    expect(problemsOf(SEPARATION_BUNDLE_UNIT_METAFILE)).toEqual(SEPARATION_BUNDLE_UNIT_CASE.expected)
    const held = comparedFiles(
      api,
      { code: 0, output: '', metafile: SEPARATION_BUNDLE_UNIT_METAFILE, startup: null },
      report.root,
    )
    expect([...(held?.values() ?? [])].map((file) => idOf(file, report.root)).sort()).toEqual(
      SEPARATION_BUNDLE_UNIT_HELD,
    )
  })

  test('fails when the list of the build does not hold the entry of the Worker, so paths it misreads never pass as nothing to compare', () => {
    expect(problemsOf(SEPARATION_BUNDLE_UNIT_ADRIFT)).toEqual([
      {
        worker: SEPARATION_API_WORKER,
        rule: SEPARATION_RULE_NAMES.BUNDLE,
        file: SEPARATION_FIXTURE_AT.API_CONFIG,
        detail: SEPARATION_MESSAGES.BUNDLE_UNREAD,
        chain: '',
      },
    ])
    expect(problemsOf({ inputs: {} })).toHaveLength(1)
  })

  test('fails on a build that ended with an error, never ended or wrote no metafile, with the errors wrangler printed', () => {
    expect(SEPARATION_BUNDLE_UNIT_UNBUILT).toHaveLength(3)
    for (const build of SEPARATION_BUNDLE_UNIT_UNBUILT) {
      expect(bundleProblems(api, build, report.root)).toEqual([
        {
          worker: SEPARATION_API_WORKER,
          rule: SEPARATION_RULE_NAMES.BUNDLE,
          file: SEPARATION_FIXTURE_AT.API_CONFIG,
          detail: SEPARATION_BUNDLE_UNIT_UNBUILT_DETAIL,
          chain: '',
        },
      ])
    }
  })

  test('shows the last lines of an output that names no error', () => {
    expect(outputTail(SEPARATION_BUNDLE_UNIT_LINES)).toBe(SEPARATION_BUNDLE_UNIT_TAIL)
  })
})

describe('the full check, which builds every Worker as a dry run with the real wrangler', () => {
  test(
    'passes on a repository whose walks hold all that its bundles hold, the two Workers with static files included',
    async () => {
      const root = buildFixture(null, roots)
      const run = await runSeparation({ root, static: false, list: false }, SEPARATION_FIXTURE_RULES)
      expect(run.lines.slice(0, -1)).toEqual(
        Object.entries(SEPARATION_FIXTURE_WALKED).map(([name, files]) => {
          const config = name === SEPARATION_API_WORKER ? SEPARATION_FIXTURE_AT.API_CONFIG : undefined
          return expect.stringMatching(
            new RegExp(
              `^separation: ${name} \\(${config ?? '[a-z/.]+'}\\): ${files} files walked, bundle compared \\(${files} files of the repository in it\\), started in \\d+\\.\\d s$`,
            ),
          )
        }),
      )
      expect(run.lines.at(-1)).toContain('5 Workers walked, 5 bundles compared, 5 Workers started')
      expect(run.code).toBe(0)
    },
    SEPARATION_BUNDLE_TIMEOUT_MS,
  )

  test(
    `fails on ${SEPARATION_CASE_UNBUILT.name}, with what wrangler said`,
    async () => {
      const report = walked(SEPARATION_CASE_UNBUILT)
      expect(report.problems).toEqual([])
      const api = workerOf(report, SEPARATION_API_WORKER)
      const comparison = await compareBundles({ ...report, workers: [api] })
      expect(comparison.bundles).toEqual([
        { worker: SEPARATION_API_WORKER, compared: false, held: [], startup: null },
      ])
      expect(comparison.problems).toHaveLength(1)
      expect(comparison.problems[0]?.detail).toStartWith(`${SEPARATION_MESSAGES.BUNDLE_UNBUILT}: `)
      expect(comparison.problems[0]?.detail).toContain('[ERROR]')
    },
    SEPARATION_BUNDLE_TIMEOUT_MS,
  )
})

describe('the full check fails, where the walk alone finds nothing, on', () => {
  for (const fixture of SEPARATION_CASES_BUNDLE) {
    test(
      fixture.name,
      async () => {
        const report = walked(fixture)
        expect(report.problems).toEqual([])
        const api = workerOf(report, SEPARATION_API_WORKER)
        const comparison = await compareBundles({ ...report, workers: [api] })
        expect(fixture.expected.length).toBeGreaterThan(0)
        expect([...comparison.problems].sort(byPlace)).toEqual([...fixture.expected].sort(byPlace))
      },
      SEPARATION_BUNDLE_TIMEOUT_MS,
    )
  }
})
