import { mkdirSync, mkdtempSync, readFileSync, rmdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, posix, resolve } from 'node:path'
import { stripVTControlCharacters } from 'node:util'

import {
  SEPARATION_BUILD_FOLDER,
  SEPARATION_BUILD_LEFTOVERS,
  SEPARATION_BUNDLE_ARGS,
  SEPARATION_BUNDLE_ASSETS_ARGS,
  SEPARATION_BUNDLE_ASSETS_FOLDER,
  SEPARATION_BUNDLE_ENV,
  SEPARATION_BUNDLE_ERROR,
  SEPARATION_BUNDLE_INPUTS,
  SEPARATION_BUNDLE_METAFILE,
  SEPARATION_BUNDLE_OUTPUTS,
  SEPARATION_BUNDLE_PLACEHOLDERS,
  SEPARATION_BUNDLE_PREFIX,
  SEPARATION_BUNDLE_SCRUBBED,
  SEPARATION_BUNDLE_TAIL,
  SEPARATION_BUNDLE_TAIL_JOIN,
  SEPARATION_CHAIN_JOIN,
  SEPARATION_DRY_RUN,
  SEPARATION_ENCODING,
  SEPARATION_LINE_BREAK,
  SEPARATION_MESSAGES,
  SEPARATION_NODE,
  SEPARATION_NODE_RUNNER,
  SEPARATION_RULE_NAMES,
  SEPARATION_START_TIMEOUT_MS,
  SEPARATION_WRANGLER_BINARY,
  SEPARATION_WRANGLER_HOME,
} from '@/worker-separation/constants'
import { idOf, isFile, isFolder, isRepositorySource, realOf, recordOf } from '@/worker-separation/files'
import { startsFor, startWorker } from '@/worker-separation/startup'
import type {
  SeparationBuild,
  SeparationBundle,
  SeparationComparison,
  SeparationMetafile,
  SeparationProblem,
  SeparationReport,
  SeparationStarts,
  SeparationStartup,
  SeparationWorker,
  SeparationWorkerConfig,
} from '@/worker-separation/types'
import { chainTo } from '@/worker-separation/walk'

const checkout = resolve(import.meta.dir, '..', '..')

export const bundleArgs = (config: SeparationWorkerConfig, folder: string): string[] =>
  [...SEPARATION_BUNDLE_ARGS, ...(config.assets ? SEPARATION_BUNDLE_ASSETS_ARGS : [])].map((arg) =>
    arg
      .replace(SEPARATION_BUNDLE_PLACEHOLDERS.CONFIG, posix.basename(config.file))
      .replace(SEPARATION_BUNDLE_PLACEHOLDERS.ASSETS, join(folder, SEPARATION_BUNDLE_ASSETS_FOLDER))
      .replace(SEPARATION_BUNDLE_PLACEHOLDERS.FOLDER, folder),
  )

export const buildCommand = (binary: string, args: string[]): string[] | null =>
  args.includes(SEPARATION_DRY_RUN)
    ? [join(checkout, ...SEPARATION_NODE_RUNNER), SEPARATION_NODE, binary, ...args]
    : null

export const bundleEnv = (env: Record<string, string | undefined>): Record<string, string | undefined> => {
  const scrubbed = { ...env }
  for (const name of SEPARATION_BUNDLE_SCRUBBED) delete scrubbed[name]
  return { ...scrubbed, ...SEPARATION_BUNDLE_ENV }
}

export const bundleBinary = (folder: string): string | null => {
  const homes = [folder, join(checkout, ...SEPARATION_WRANGLER_HOME)]
  const found = homes.map((home) => join(home, ...SEPARATION_WRANGLER_BINARY)).find(isFile)
  return found === undefined ? null : realOf(found)
}

const isRecord = (value: unknown): boolean =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

export const readMetafile = (file: string): SeparationMetafile | null => {
  try {
    const parsed = recordOf(JSON.parse(readFileSync(file, SEPARATION_ENCODING)))
    const inputs = parsed[SEPARATION_BUNDLE_INPUTS]
    const outputs = parsed[SEPARATION_BUNDLE_OUTPUTS]
    if (!isRecord(inputs)) return null
    return {
      inputs: inputs as SeparationMetafile['inputs'],
      ...(isRecord(outputs) ? { outputs: outputs as SeparationMetafile['outputs'] } : {}),
    }
  } catch {
    return null
  }
}

export const outputTail = (output: string): string => {
  const lines = stripVTControlCharacters(output)
    .split(SEPARATION_LINE_BREAK)
    .map((line) => line.trim())
    .filter((line) => line !== '')
  const errors = lines.filter((line) => line.includes(SEPARATION_BUNDLE_ERROR))
  return (errors.length > 0 ? errors.slice(0, SEPARATION_BUNDLE_TAIL) : lines.slice(-SEPARATION_BUNDLE_TAIL)).join(
    SEPARATION_BUNDLE_TAIL_JOIN,
  )
}

export const buildWorker = async (
  worker: SeparationWorker,
  binary: string | null,
  starts: SeparationStarts,
): Promise<SeparationBuild> => {
  const folder = mkdtempSync(join(tmpdir(), SEPARATION_BUNDLE_PREFIX))
  try {
    if (binary === null) {
      return { code: null, output: SEPARATION_MESSAGES.BUNDLE_NO_WRANGLER, metafile: null, startup: null }
    }
    const command = buildCommand(binary, bundleArgs(worker.config, folder))
    if (command === null) {
      return { code: null, output: SEPARATION_MESSAGES.BUNDLE_NO_DRY_RUN, metafile: null, startup: null }
    }
    mkdirSync(join(folder, SEPARATION_BUNDLE_ASSETS_FOLDER))
    const child = Bun.spawn(command, {
      cwd: worker.config.folder,
      env: bundleEnv(process.env),
      stdin: 'ignore',
      stdout: 'pipe',
      stderr: 'pipe',
    })
    const [stdout, stderr, code] = await Promise.all([
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
      child.exited,
    ])
    const metafile = readMetafile(join(folder, SEPARATION_BUNDLE_METAFILE))
    const startup =
      code === 0 && metafile !== null
        ? await starts.turns(() => startWorker(worker, binary, folder, metafile, starts, bundleEnv(process.env)))
        : null
    return { code, output: [stdout, stderr].join(SEPARATION_LINE_BREAK), metafile, startup }
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

const realIn = (folder: string, name: string): string | null => {
  const path = resolve(folder, name)
  return isFile(path) ? realOf(path) : null
}

export const heldFiles = (
  worker: SeparationWorker,
  metafile: SeparationMetafile,
  root: string,
): Map<string, string> => {
  const held = new Map<string, string>()
  for (const key of Object.keys(metafile.inputs).sort()) {
    const file = realIn(worker.config.folder, key)
    if (file !== null && isRepositorySource(file, root)) held.set(key, file)
  }
  return held
}

const bundleChain = (
  worker: SeparationWorker,
  metafile: SeparationMetafile,
  key: string,
  root: string,
): string => {
  const importers = Object.keys(metafile.inputs)
    .filter((name) => (metafile.inputs[name].imports ?? []).some((entry) => entry.path === key))
    .map((name) => realIn(worker.config.folder, name))
    .filter((file) => file !== null)
  const walked = importers.find((file) => worker.walk.files.has(file))
  const [first] = importers
  const target = realIn(worker.config.folder, key)
  if (target === null || first === undefined) return ''
  return [
    walked === undefined ? idOf(first, root) : chainTo(worker.walk, walked, root),
    idOf(target, root),
  ].join(SEPARATION_CHAIN_JOIN)
}

export const comparedFiles = (
  worker: SeparationWorker,
  build: SeparationBuild,
  root: string,
): Map<string, string> | null => {
  if (build.code !== 0 || build.metafile === null) return null
  const held = heldFiles(worker, build.metafile, root)
  const files = new Set(held.values())
  const entries = [...worker.walk.files].filter(([, from]) => from === null).map(([file]) => file)
  return entries.length === 0 || entries.some((entry) => !files.has(entry)) ? null : held
}

export const startupProblems = (
  worker: SeparationWorker,
  startup: SeparationStartup | null,
): SeparationProblem[] =>
  startup === null || startup.started
    ? []
    : [
        {
          worker: worker.name,
          rule: SEPARATION_RULE_NAMES.STARTUP,
          file: worker.config.file,
          detail: startup.detail,
          chain: '',
        },
      ]

export const bundleProblems = (
  worker: SeparationWorker,
  build: SeparationBuild,
  root: string,
): SeparationProblem[] => {
  const problem = (file: string, detail: string, chain: string): SeparationProblem => ({
    worker: worker.name,
    rule: SEPARATION_RULE_NAMES.BUNDLE,
    file,
    detail,
    chain,
  })
  const { metafile } = build
  if (build.code !== 0 || metafile === null) {
    const detail = [SEPARATION_MESSAGES.BUNDLE_UNBUILT, outputTail(build.output)]
      .filter((part) => part !== '')
      .join(': ')
    return [problem(worker.config.file, detail, '')]
  }
  const started = startupProblems(worker, build.startup)
  const held = comparedFiles(worker, build, root)
  if (held === null) return [problem(worker.config.file, SEPARATION_MESSAGES.BUNDLE_UNREAD, ''), ...started]
  return [
    ...[...held]
      .filter(([, file]) => !worker.walk.files.has(file))
      .map(([key, file]) =>
        problem(idOf(file, root), SEPARATION_MESSAGES.BUNDLE_UNREACHED, bundleChain(worker, metafile, key, root)),
      ),
    ...started,
  ]
}

const removeEmpty = (folder: string): void => {
  try {
    rmdirSync(folder)
  } catch {
    return
  }
}

const bundleOf = (worker: SeparationWorker, build: SeparationBuild, root: string): SeparationBundle => {
  const held = comparedFiles(worker, build, root)
  return {
    worker: worker.name,
    compared: held !== null,
    held: [...(held ?? new Map<string, string>()).values()].map((file) => idOf(file, root)),
    startup: build.startup,
  }
}

export const compareBundles = async (
  report: SeparationReport,
  timeout: number = SEPARATION_START_TIMEOUT_MS,
): Promise<SeparationComparison> => {
  const folders = [...new Set(report.workers.map((worker) => worker.config.folder))]
  const fresh = folders.filter((folder) => !isFolder(join(folder, SEPARATION_BUILD_FOLDER)))
  const starts = startsFor(report.root, timeout)
  const builds = await Promise.all(
    report.workers.map((worker) => buildWorker(worker, bundleBinary(worker.config.folder), starts)),
  )
  for (const folder of fresh) {
    for (const left of SEPARATION_BUILD_LEFTOVERS) removeEmpty(join(folder, left))
  }
  return {
    bundles: report.workers.map((worker, index) => bundleOf(worker, builds[index], report.root)),
    problems: report.workers.flatMap((worker, index) => bundleProblems(worker, builds[index], report.root)),
  }
}
