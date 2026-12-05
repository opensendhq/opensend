import type {
  DashboardBucket,
  DashboardBucketObject,
  DashboardBucketOptions,
} from '@repo/api/types/interfaces/dashboard-images'
import type { DashboardBytes } from '@repo/api/types/types/dashboard-images'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  SERVER_NOTE_SUFFIX,
  SERVER_PRIVATE_DIR_MODE,
  SERVER_PRIVATE_FILE_MODE,
} from '#server/constants/server'
import type { FileNote } from '#server/types/interfaces/server'

const nameOf = (key: string): string => createHash('sha256').update(key).digest('hex')

export const folderBucket = (folder: string): DashboardBucket => {
  mkdirSync(folder, { recursive: true, mode: SERVER_PRIVATE_DIR_MODE })
  const fileOf = (key: string): string => join(folder, nameOf(key))
  const noteOf = (key: string): string => `${fileOf(key)}${SERVER_NOTE_SUFFIX}`

  return {
    put: async (key: string, value: DashboardBytes, options?: DashboardBucketOptions) => {
      const note: FileNote = { key, contentType: options?.httpMetadata?.contentType ?? null }
      writeFileSync(fileOf(key), value, { mode: SERVER_PRIVATE_FILE_MODE })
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
  }
}
