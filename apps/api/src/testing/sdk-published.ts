import { DASHBOARD_SURFACE_STATE_COMMAND, DASHBOARD_SURFACE_STATE_FOLDER } from '#api/constants/dashboard-surfaces'
import {
  SDK_PUBLISHED_DIGEST,
  SDK_PUBLISHED_FILE,
  SDK_PUBLISHED_LEFT_OUT,
  SDK_PUBLISHED_ROOTS,
  SDK_PUBLISHED_SHIPPED,
  SDK_PUBLISHED_SKIPPED_FOLDERS,
} from '#api/constants/sdk-published'
import { surfaceFolder } from '#api/testing/surface'
import type { SdkShipped } from '#api/types/interfaces/sdk-languages'
import type {
  SdkPublished,
  SdkPublishedId,
  SdkPublishedState,
} from '#api/types/types/sdk-languages'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const repository = (): string => resolve(import.meta.dir, '../../../..')

const filesUnder = (root: string, folder: string): string[] =>
  readdirSync(join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = folder ? `${folder}/${entry.name}` : entry.name
    if (!entry.isDirectory()) return entry.isFile() ? [path] : []
    return SDK_PUBLISHED_SKIPPED_FOLDERS.includes(entry.name) ? [] : filesUnder(root, path)
  })

const digestOf = (content: string | Uint8Array): string =>
  createHash(SDK_PUBLISHED_DIGEST).update(content).digest('hex')

export const sdkShippedUnder = (root: string, shipped: RegExp): SdkShipped => {
  const files = filesUnder(root, '')
    .filter((path) => shipped.test(path) && !SDK_PUBLISHED_LEFT_OUT.test(path))
    .sort()
  const lines = files.map((path) => `${path}\0${digestOf(readFileSync(join(root, path)))}\n`)
  return { digest: digestOf(lines.join('')), files }
}

export const sdkShipped = (language: SdkPublishedId): SdkShipped =>
  sdkShippedUnder(join(repository(), SDK_PUBLISHED_ROOTS[language]), SDK_PUBLISHED_SHIPPED[language])

export const sdkPublishedPath = (): string => join(surfaceFolder(), SDK_PUBLISHED_FILE)

export const sdkPublishedRecorded = (): SdkPublished => {
  const path = sdkPublishedPath()
  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as SdkPublished) : {}
}

export const sdkPublishedState = (from: string): SdkPublishedState => {
  const read = Bun.spawnSync(DASHBOARD_SURFACE_STATE_COMMAND, {
    cwd: resolve(from, DASHBOARD_SURFACE_STATE_FOLDER),
    stdout: 'pipe',
    stderr: 'pipe',
  })
  if (read.exitCode !== 0) {
    throw new Error(`The release state could not be read:\n${read.stderr.toString().trim()}`)
  }
  return JSON.parse(read.stdout.toString()) as SdkPublishedState
}
