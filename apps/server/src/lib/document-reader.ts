import { DASHBOARD_ASK_FILE_TYPES } from '@repo/api/constants/dashboard-ask-files'
import { fillPath } from '@repo/api/constants/paths'
import { valuesOf } from '@repo/api/constants/sets'
import { documentText } from '@repo/api/lib/dashboard/ask-documents'
import type { DashboardHostReads } from '@repo/api/types/types/dashboard-host'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { SERVER_COMMANDS } from '#server/constants/server'
import { SERVER_BUNDLE_NAME } from '#server/constants/server-bundle'
import { SERVER_PATHS } from '#server/constants/server-paths'
import {
  SERVER_READER_FLAGS,
  SERVER_READER_KILL,
  SERVER_READER_KILOBYTE,
  SERVER_READER_LANES,
  SERVER_READER_LINUX,
  SERVER_READER_MEMORY_BYTES,
  SERVER_READER_MS,
  SERVER_READER_RESIDENT,
  SERVER_READER_WAITING_MAX,
  SERVER_READER_WATCH_MS,
  serverReaderSizeWords,
} from '#server/constants/server-reader'

const programFile = (): string => {
  const packed = join(import.meta.dir, SERVER_BUNDLE_NAME)
  return existsSync(packed) ? packed : join(import.meta.dir, SERVER_PATHS.PROGRAM)
}

const statusFileOf = (pid: number): string =>
  fillPath(SERVER_PATHS.PROCESS_STATUS, { pid: String(pid) })

const residentBytes = (pid: number): number => {
  const kilobytes =
    process.platform === SERVER_READER_LINUX
      ? SERVER_READER_RESIDENT.exec(readFileSync(statusFileOf(pid), 'utf8'))?.[1]
      : Bun.spawnSync(serverReaderSizeWords(pid)).stdout.toString().trim()
  return Number(kilobytes ?? 0) * SERVER_READER_KILOBYTE
}

const outgrown = (pid: number): boolean => {
  try {
    return residentBytes(pid) > SERVER_READER_MEMORY_BYTES
  } catch {
    return true
  }
}

const readApart: DashboardHostReads = async (type, bytes) => {
  const program = programFile()
  const reading = Bun.spawn(
    [process.execPath, ...SERVER_READER_FLAGS, program, SERVER_COMMANDS.READ_DOCUMENT, type],
    {
      cwd: dirname(program),
      env: {},
      stdin: bytes,
      stdout: 'pipe',
      stderr: 'ignore',
      timeout: SERVER_READER_MS,
      killSignal: SERVER_READER_KILL,
    },
  )
  const watch = setInterval(() => {
    if (outgrown(reading.pid)) reading.kill(SERVER_READER_KILL)
  }, SERVER_READER_WATCH_MS)
  try {
    const text = await new Response(reading.stdout).text()
    return (await reading.exited) === 0 ? text : null
  } finally {
    clearInterval(watch)
  }
}

export const documentReader = (read: DashboardHostReads = readApart): DashboardHostReads => {
  const waiting: (() => void)[] = []
  let busy = 0
  const entered = async (): Promise<boolean> => {
    if (busy < SERVER_READER_LANES) {
      busy += 1
      return true
    }
    if (waiting.length >= SERVER_READER_WAITING_MAX) return false
    await new Promise<void>((resolve) => waiting.push(resolve))
    return true
  }
  const left = (): void => {
    const next = waiting.shift()
    if (next) next()
    else busy -= 1
  }
  return async (type, bytes) => {
    if (!(await entered())) return null
    try {
      return await read(type, bytes)
    } finally {
      left()
    }
  }
}

export const printDocument = async (named: string): Promise<boolean> => {
  const type = valuesOf(DASHBOARD_ASK_FILE_TYPES).find((entry) => entry === named)
  const text = type ? await documentText(type, new Uint8Array(await Bun.stdin.arrayBuffer())) : null
  if (text === null) return false
  await Bun.write(Bun.stdout, text)
  return true
}
