import { readdirSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { stripVTControlCharacters } from 'node:util'

import {
  SEPARATION_ENCODING,
  SEPARATION_ERROR_WORD,
  SEPARATION_LINE_BREAK,
  SEPARATION_MESSAGES,
  SEPARATION_MINIFLARE,
  SEPARATION_MODULE_EXTENSIONS,
  SEPARATION_MODULE_TYPES,
  SEPARATION_MS_PER_SECOND,
  SEPARATION_NODE,
  SEPARATION_NODE_RUNNER,
  SEPARATION_SECONDS_DIGITS,
  SEPARATION_SOURCE_MAP_EXTENSION,
  SEPARATION_START_ERROR_LEVEL,
  SEPARATION_START_FRAME,
  SEPARATION_START_GRACE_MS,
  SEPARATION_START_HOST,
  SEPARATION_START_KILL,
  SEPARATION_START_PORT,
  SEPARATION_START_SCRIPT,
  SEPARATION_START_SERVICE,
  SEPARATION_START_UNCAUGHT,
  SEPARATION_WRANGLER_MANIFEST,
} from '@/worker-separation/constants'
import { isFile, recordOf } from '@/worker-separation/files'
import { originalPosition, readSourceMap, sourcePlace } from '@/worker-separation/source-map'
import type {
  SeparationMetafile,
  SeparationSourceMap,
  SeparationStartLog,
  SeparationStartModule,
  SeparationStartRequest,
  SeparationStartResult,
  SeparationStarts,
  SeparationStartup,
  SeparationTurns,
  SeparationWorker,
} from '@/worker-separation/types'

const checkout = resolve(import.meta.dir, '..', '..')

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error))

const firstLine = (text: string): string => text.split(SEPARATION_LINE_BREAK)[0]?.trim() ?? ''

export const secondsOf = (ms: number): string =>
  (ms / SEPARATION_MS_PER_SECOND).toFixed(SEPARATION_SECONDS_DIGITS)

export const takingTurns = (): SeparationTurns => {
  let last: Promise<unknown> = Promise.resolve()
  return (task) => {
    const next = last.then(task)
    last = next.catch(() => undefined)
    return next
  }
}

export const startsFor = (root: string, timeout: number): SeparationStarts => ({
  root,
  turns: takingTurns(),
  timeout,
})

export const mainModuleOf = (worker: SeparationWorker, metafile: SeparationMetafile): string | null => {
  const mains = Object.entries(metafile.outputs ?? {})
    .filter(
      ([path, output]) =>
        output.entryPoint !== undefined &&
        SEPARATION_MODULE_EXTENSIONS[extname(path)] === SEPARATION_MODULE_TYPES.ES_MODULE,
    )
    .map(([path]) => resolve(worker.config.folder, path))
  const [main] = mains
  return mains.length === 1 && main !== undefined && isFile(main) ? main : null
}

export const startModules = (folder: string, main: string): SeparationStartModule[] => {
  const others = readdirSync(folder, { recursive: true, encoding: SEPARATION_ENCODING })
    .map((name) => join(folder, name))
    .filter((path) => path !== main && SEPARATION_MODULE_EXTENSIONS[extname(path)] !== undefined && isFile(path))
    .sort()
  return [main, ...others].map((path) => ({
    type: SEPARATION_MODULE_EXTENSIONS[extname(path)] ?? SEPARATION_MODULE_TYPES.ES_MODULE,
    path,
  }))
}

export const startRequest = (
  worker: SeparationWorker,
  binary: string,
  modules: SeparationStartModule[],
  folder: string,
  timeout: number,
): SeparationStartRequest => ({
  wrangler: join(binary, ...SEPARATION_WRANGLER_MANIFEST),
  miniflare: SEPARATION_MINIFLARE,
  timeout,
  timeoutFailure: `${SEPARATION_MESSAGES.STARTUP_TIMEOUT} ${secondsOf(timeout)} s`,
  options: {
    name: worker.name,
    host: SEPARATION_START_HOST,
    port: SEPARATION_START_PORT,
    cf: false,
    ...(worker.config.compatibilityDate === null ? {} : { compatibilityDate: worker.config.compatibilityDate }),
    compatibilityFlags: worker.config.compatibilityFlags,
    modulesRoot: folder,
    modules,
  },
})

export const startCommand = (): string[] => [
  join(checkout, ...SEPARATION_NODE_RUNNER),
  SEPARATION_NODE,
  join(import.meta.dir, SEPARATION_START_SCRIPT),
]

const logOf = (value: unknown): SeparationStartLog | null => {
  const raw = recordOf(value)
  return typeof raw.level === 'string' && typeof raw.message === 'string'
    ? { level: raw.level, message: raw.message }
    : null
}

const parsedLog = (line: string): SeparationStartLog | null => {
  try {
    return logOf(JSON.parse(line))
  } catch {
    return null
  }
}

export const parseStartResult = (stdout: string): SeparationStartResult | null => {
  const last = stdout.trim().split(SEPARATION_LINE_BREAK).at(-1) ?? ''
  try {
    const raw = recordOf(JSON.parse(last))
    if (typeof raw.started !== 'boolean' || typeof raw.failure !== 'string' || typeof raw.ms !== 'number') {
      return null
    }
    return {
      started: raw.started,
      failure: raw.failure,
      ms: raw.ms,
      logs: (Array.isArray(raw.logs) ? raw.logs : []).map(logOf).filter((log) => log !== null),
    }
  } catch {
    return null
  }
}

const failureOf = (stderr: string, code: number | null): string => {
  const lines = stripVTControlCharacters(stderr)
    .split(SEPARATION_LINE_BREAK)
    .map((line) => line.trim())
    .filter((line) => line !== '')
  return (
    lines.find((line) => line.includes(SEPARATION_ERROR_WORD)) ??
    lines.at(-1) ??
    `${SEPARATION_MESSAGES.STARTUP_NO_ANSWER} (exit ${code})`
  )
}

export const runStart = async (
  request: SeparationStartRequest,
  env: Record<string, string | undefined>,
): Promise<SeparationStartResult> => {
  const child = Bun.spawn(startCommand(), {
    cwd: request.options.modulesRoot,
    env,
    stdin: new Blob([JSON.stringify(request)]),
    stdout: 'pipe',
    stderr: 'pipe',
  })
  const timer = setTimeout(() => child.kill(SEPARATION_START_KILL), request.timeout + SEPARATION_START_GRACE_MS)
  try {
    const [stdout, stderr, code] = await Promise.all([
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
      child.exited,
    ])
    return (
      parseStartResult(stdout) ?? { started: false, failure: failureOf(stderr, code), ms: 0, logs: [] }
    )
  } finally {
    clearTimeout(timer)
  }
}

const errorMessages = (result: SeparationStartResult): string[] =>
  [...result.logs, ...result.failure.split(SEPARATION_LINE_BREAK).map(parsedLog)]
    .filter((log) => log !== null && log.level === SEPARATION_START_ERROR_LEVEL)
    .map((log) => log?.message ?? '')

const framePlace = (
  text: string,
  folder: string,
  maps: Map<string, SeparationSourceMap | null>,
  root: string,
): string | null => {
  const match = SEPARATION_START_FRAME.exec(text)
  if (match === null) return null
  const [, name = '', line = '', column = ''] = match
  const mapFile = `${join(folder, name)}${SEPARATION_SOURCE_MAP_EXTENSION}`
  if (!maps.has(mapFile)) maps.set(mapFile, isFile(mapFile) ? readSourceMap(mapFile) : null)
  const map = maps.get(mapFile) ?? null
  const position = map === null ? null : originalPosition(map, Number(line), Number(column))
  if (map === null || position === null) return null
  const place = sourcePlace(map, mapFile, position.source, root)
  return place === null ? null : `${place}:${position.line}:${position.column}`
}

export const firstFrame = (lines: string[], folder: string, root: string): string | null => {
  const maps = new Map<string, SeparationSourceMap | null>()
  for (const line of lines) {
    const place = framePlace(line, folder, maps, root)
    if (place !== null) return place
  }
  return null
}

export const startupOf = (result: SeparationStartResult, folder: string, root: string): SeparationStartup => {
  if (result.started) return { started: true, detail: '', ms: result.ms }
  const messages = errorMessages(result)
  const thrown = messages.find((message) =>
    message.replace(SEPARATION_START_SERVICE, '').startsWith(SEPARATION_START_UNCAUGHT),
  )
  if (thrown === undefined) {
    const said = firstLine((messages[0] ?? result.failure).replace(SEPARATION_START_SERVICE, ''))
    return { started: false, detail: `${SEPARATION_MESSAGES.STARTUP_UNSTARTED}: ${said}`, ms: result.ms }
  }
  const [first = '', ...frames] = thrown.split(SEPARATION_LINE_BREAK)
  const error = first.replace(SEPARATION_START_SERVICE, '').trim()
  const frame = firstFrame(frames, folder, root)
  return {
    started: false,
    detail: `${SEPARATION_MESSAGES.STARTUP_THROWS}: ${frame === null ? error : `${error}, at ${frame}`}`,
    ms: result.ms,
  }
}

export const startWorker = async (
  worker: SeparationWorker,
  binary: string,
  folder: string,
  metafile: SeparationMetafile,
  starts: SeparationStarts,
  env: Record<string, string | undefined>,
): Promise<SeparationStartup> => {
  try {
    const main = mainModuleOf(worker, metafile)
    if (main === null) {
      return {
        started: false,
        detail: `${SEPARATION_MESSAGES.STARTUP_UNSTARTED}: ${SEPARATION_MESSAGES.STARTUP_NO_MODULE}`,
        ms: 0,
      }
    }
    const request = startRequest(worker, binary, startModules(folder, main), folder, starts.timeout)
    return startupOf(await runStart(request, env), folder, starts.root)
  } catch (error) {
    return { started: false, detail: `${SEPARATION_MESSAGES.STARTUP_UNSTARTED}: ${messageOf(error)}`, ms: 0 }
  }
}
