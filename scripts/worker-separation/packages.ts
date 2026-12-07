import { readdirSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'

import {
  SEPARATION_EXPORT_CONDITIONS,
  SEPARATION_FILE_SUFFIXES,
  SEPARATION_INDEX,
  SEPARATION_INDEX_FILES,
  SEPARATION_MANIFEST,
  SEPARATION_PACKAGE_ROOT,
  SEPARATION_TYPESCRIPT_TWINS,
  SEPARATION_WILDCARD,
  SEPARATION_WORKSPACE_GLOB,
} from '@/worker-separation/constants'
import { isFile, isFolder, readManifest, realOf, recordOf } from '@/worker-separation/files'

const candidatesOf = (base: string): string[] => {
  const extension = extname(base)
  const twins = Object.hasOwn(SEPARATION_TYPESCRIPT_TWINS, extension)
    ? SEPARATION_TYPESCRIPT_TWINS[extension]
    : []
  return [
    ...SEPARATION_FILE_SUFFIXES.map((suffix) => `${base}${suffix}`),
    ...twins.map((twin) => `${base.slice(0, base.length - extension.length)}${twin}`),
    ...SEPARATION_INDEX_FILES.map((index) => join(base, index)),
  ]
}

export const resolveFile = (base: string): string | null => {
  const found = candidatesOf(base).find(isFile)
  return found === undefined ? null : realOf(found)
}

const captureOf = (pattern: string, specifier: string): string | null => {
  const star = pattern.indexOf(SEPARATION_WILDCARD)
  if (star === -1) return pattern === specifier ? '' : null
  const head = pattern.slice(0, star)
  const tail = pattern.slice(star + 1)
  if (specifier.length < head.length + tail.length) return null
  if (!specifier.startsWith(head) || !specifier.endsWith(tail)) return null
  return specifier.slice(head.length, specifier.length - tail.length)
}

export const mappedTargets = (table: Record<string, string[]>, specifier: string): string[] | null => {
  if (Object.hasOwn(table, specifier) && !specifier.includes(SEPARATION_WILDCARD)) return table[specifier]
  let best: string[] | null = null
  let bestLength = -1
  for (const [pattern, targets] of Object.entries(table)) {
    const capture = captureOf(pattern, specifier)
    if (capture === null) continue
    const length = pattern.indexOf(SEPARATION_WILDCARD)
    if (length <= bestLength) continue
    best = targets.map((target) => target.replace(SEPARATION_WILDCARD, capture))
    bestLength = length
  }
  return best
}

export const conditionTarget = (value: unknown): string | null => {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) {
    return value.map(conditionTarget).find((target) => target !== null) ?? null
  }
  for (const [condition, inner] of Object.entries(recordOf(value))) {
    if (!SEPARATION_EXPORT_CONDITIONS.includes(condition)) continue
    const target = conditionTarget(inner)
    if (target !== null) return target
  }
  return null
}

export const exportTarget = (exported: unknown, subpath: string): string | null => {
  if (typeof exported === 'string' || Array.isArray(exported)) {
    return subpath === SEPARATION_PACKAGE_ROOT ? conditionTarget(exported) : null
  }
  const table = recordOf(exported)
  if (!Object.keys(table).some((key) => key.startsWith(SEPARATION_PACKAGE_ROOT))) {
    return subpath === SEPARATION_PACKAGE_ROOT ? conditionTarget(table) : null
  }
  const targets: Record<string, string[]> = {}
  for (const [key, value] of Object.entries(table)) {
    const target = conditionTarget(value)
    if (target !== null) targets[key] = [target]
  }
  return mappedTargets(targets, subpath)?.[0] ?? null
}

export const packageEntry = (folder: string, subpath: string): string | null => {
  const manifest = readManifest(folder)
  if (manifest.exports !== undefined) {
    const target = exportTarget(manifest.exports, subpath)
    return target === null ? null : resolveFile(resolve(folder, target))
  }
  if (subpath !== SEPARATION_PACKAGE_ROOT) return resolveFile(resolve(folder, subpath))
  for (const entry of [manifest.module, manifest.main, SEPARATION_INDEX]) {
    const file = typeof entry === 'string' ? resolveFile(resolve(folder, entry)) : null
    if (file !== null) return file
  }
  return null
}

export const workspacePackages = (root: string): Record<string, string> => {
  const packages: Record<string, string> = {}
  const globs = readManifest(root).workspaces
  for (const glob of Array.isArray(globs) ? globs : []) {
    const wide = glob.endsWith(SEPARATION_WORKSPACE_GLOB)
    const parent = join(root, wide ? glob.slice(0, -SEPARATION_WORKSPACE_GLOB.length) : glob)
    if (!isFolder(parent)) continue
    const folders = wide
      ? readdirSync(parent, { withFileTypes: true })
          .filter((entry) => entry.isDirectory())
          .map((entry) => join(parent, entry.name))
      : [parent]
    for (const folder of folders) {
      const name = isFile(join(folder, SEPARATION_MANIFEST)) ? readManifest(folder).name : undefined
      if (typeof name === 'string' && name !== '') packages[name] = realOf(folder)
    }
  }
  return packages
}
