import * as ts from 'typescript'
import { readFileSync, realpathSync, statSync } from 'node:fs'
import { dirname, join, posix, relative, sep } from 'node:path'

import {
  SEPARATION_ENCODING,
  SEPARATION_MANIFEST,
  SEPARATION_NODE_MODULES,
} from '@/worker-separation/constants'
import type { SeparationManifest, SeparationParsed } from '@/worker-separation/types'

export const isFile = (path: string): boolean => {
  try {
    return statSync(path, { throwIfNoEntry: false })?.isFile() ?? false
  } catch {
    return false
  }
}

export const isFolder = (path: string): boolean => {
  try {
    return statSync(path, { throwIfNoEntry: false })?.isDirectory() ?? false
  } catch {
    return false
  }
}

export const realOf = (path: string): string => realpathSync.native(path)

export const idOf = (file: string, root: string): string =>
  file.startsWith(`${root}${sep}`) ? relative(root, file).split(sep).join(posix.sep) : file

export const isRepositorySource = (path: string, root: string): boolean =>
  path.startsWith(`${root}${sep}`) && !path.split(sep).includes(SEPARATION_NODE_MODULES)

export const readJson = (file: string): SeparationParsed => {
  const parsed = ts.parseConfigFileTextToJson(file, readFileSync(file, SEPARATION_ENCODING))
  return {
    value: parsed.config ?? null,
    problem: parsed.error ? ts.flattenDiagnosticMessageText(parsed.error.messageText, ' ') : null,
  }
}

export const readToml = (file: string): SeparationParsed => {
  try {
    return { value: Bun.TOML.parse(readFileSync(file, SEPARATION_ENCODING)), problem: null }
  } catch (error) {
    return { value: null, problem: error instanceof Error ? error.message : String(error) }
  }
}

export const recordOf = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value) ? { ...value } : {}

export const readManifest = (folder: string): SeparationManifest => {
  const file = join(folder, SEPARATION_MANIFEST)
  return isFile(file) ? (recordOf(readJson(file).value) as SeparationManifest) : {}
}

export const nearestFolder = (start: string, name: string, root: string): string | null => {
  for (let folder = start; ; folder = dirname(folder)) {
    if (isFile(join(folder, name))) return folder
    if (folder === root || dirname(folder) === folder) return null
  }
}

export const installedFolder = (name: string, from: string, root: string): string | null => {
  for (let folder = dirname(from); ; folder = dirname(folder)) {
    const candidate = join(folder, SEPARATION_NODE_MODULES, name)
    if (isFolder(candidate)) return realOf(candidate)
    if (folder === root || dirname(folder) === folder) return null
  }
}
