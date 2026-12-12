import type {
  DashboardBucket,
  DashboardBucketListOptions,
  DashboardBucketListing,
  DashboardBucketObject,
  DashboardBucketOptions,
} from '@repo/api/types/interfaces/dashboard-images'
import type { DashboardFileBody } from '@repo/api/types/types/dashboard-images'
import { createHash } from 'node:crypto'
import {
  closeSync,
  existsSync,
  fchmodSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
  writeSync,
} from 'node:fs'
import { join } from 'node:path'
import {
  SERVER_NOTE_SUFFIX,
  SERVER_PART_SUFFIX,
  SERVER_PRIVATE_DIR_MODE,
  SERVER_PRIVATE_FILE_MODE,
} from '#server/constants/server'
import type { FileNote } from '#server/types/interfaces/server'

const nameOf = (key: string): string => createHash('sha256').update(key).digest('hex')

const noteIn = (file: string): FileNote | null => {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as FileNote
  } catch {
    return null
  }
}

const writtenTo = (file: number, bytes: Uint8Array): void => {
  let at = 0
  while (at < bytes.byteLength) at += writeSync(file, bytes, at, bytes.byteLength - at)
}

export const folderBucket = (folder: string): DashboardBucket => {
  mkdirSync(folder, { recursive: true, mode: SERVER_PRIVATE_DIR_MODE })
  const fileOf = (key: string): string => join(folder, nameOf(key))
  const noteOf = (key: string): string => `${fileOf(key)}${SERVER_NOTE_SUFFIX}`

  const streamed = async (key: string, value: ReadableStream<Uint8Array>): Promise<void> => {
    const part = `${fileOf(key)}${SERVER_PART_SUFFIX}`
    const reader = value.getReader()
    const file = openSync(part, 'w', SERVER_PRIVATE_FILE_MODE)
    try {
      try {
        fchmodSync(file, SERVER_PRIVATE_FILE_MODE)
        for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
          writtenTo(file, chunk.value)
        }
      } finally {
        closeSync(file)
      }
      renameSync(part, fileOf(key))
    } catch (cause) {
      rmSync(part, { force: true })
      throw cause
    }
  }

  return {
    put: async (key: string, value: DashboardFileBody, options?: DashboardBucketOptions) => {
      const note: FileNote = { key, contentType: options?.httpMetadata?.contentType ?? null }
      if (value instanceof ReadableStream) await streamed(key, value)
      else writeFileSync(fileOf(key), value, { mode: SERVER_PRIVATE_FILE_MODE })
      writeFileSync(noteOf(key), JSON.stringify(note), { mode: SERVER_PRIVATE_FILE_MODE })
      return note
    },
    get: async (key: string): Promise<DashboardBucketObject | null> => {
      if (!existsSync(fileOf(key)) || !existsSync(noteOf(key))) return null
      const note = JSON.parse(readFileSync(noteOf(key), 'utf8')) as FileNote
      const file = Bun.file(fileOf(key))
      return {
        size: file.size,
        ...(note.contentType ? { httpMetadata: { contentType: note.contentType } } : {}),
        body: file.stream() as ReadableStream<Uint8Array>,
      }
    },
    delete: async (keys: string[]) => {
      for (const key of keys) {
        rmSync(fileOf(key), { force: true })
        rmSync(noteOf(key), { force: true })
      }
    },
    list: async (options: DashboardBucketListOptions): Promise<DashboardBucketListing> => {
      const prefix = options.prefix ?? ''
      const keys = readdirSync(folder)
        .filter((name) => name.endsWith(SERVER_NOTE_SUFFIX))
        .flatMap((name) => noteIn(join(folder, name))?.key ?? [])
        .filter((key) => key.startsWith(prefix))
      return { objects: keys.map((key) => ({ key })), truncated: false }
    },
  }
}
