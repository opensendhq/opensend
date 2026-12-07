import { isBuiltin } from 'node:module'
import { dirname, isAbsolute, join, resolve } from 'node:path'

import {
  SEPARATION_MANIFEST,
  SEPARATION_PACKAGE_NAME,
  SEPARATION_PACKAGE_ROOT,
  SEPARATION_REASONS,
  SEPARATION_RELATIVE_IMPORT,
  SEPARATION_RUNTIME_PREFIXES,
  SEPARATION_SUBPATH_PREFIX,
} from '@/worker-separation/constants'
import {
  installedFolder,
  isRepositorySource,
  nearestFolder,
  readManifest,
  recordOf,
} from '@/worker-separation/files'
import {
  conditionTarget,
  mappedTargets,
  packageEntry,
  resolveFile,
} from '@/worker-separation/packages'
import { nearestTsconfig } from '@/worker-separation/tsconfigs'
import type { SeparationResolution, SeparationSetup } from '@/worker-separation/types'

const resolved = (file: string | null, reason: string): SeparationResolution => ({
  file,
  name: null,
  problem: file === null ? reason : null,
})

const isPath = (specifier: string): boolean =>
  SEPARATION_RELATIVE_IMPORT.test(specifier) || isAbsolute(specifier)

export const resolvePackage = (
  specifier: string,
  from: string,
  setup: SeparationSetup,
): SeparationResolution => {
  const name = SEPARATION_PACKAGE_NAME.exec(specifier)?.[1] ?? specifier
  const subpath = `${SEPARATION_PACKAGE_ROOT}${specifier.slice(name.length)}`
  if (Object.hasOwn(setup.packages, name)) {
    return resolved(packageEntry(setup.packages[name], subpath), SEPARATION_REASONS.WORKSPACE_MISSING)
  }
  if (isBuiltin(specifier) || SEPARATION_RUNTIME_PREFIXES.some((prefix) => specifier.startsWith(prefix))) {
    return { file: null, name, problem: null }
  }
  const installed = installedFolder(name, from, setup.root)
  if (installed === null) return resolved(null, SEPARATION_REASONS.PACKAGE_MISSING)
  if (isRepositorySource(installed, setup.root)) {
    return resolved(packageEntry(installed, subpath), SEPARATION_REASONS.LINKED_MISSING)
  }
  return { file: null, name, problem: null }
}

export const resolveAlias = (target: string, setup: SeparationSetup): SeparationResolution => {
  if (isPath(target)) {
    return resolved(resolveFile(resolve(setup.folder, target)), SEPARATION_REASONS.ALIAS_MISSING)
  }
  return resolvePackage(target, join(setup.folder, SEPARATION_MANIFEST), setup)
}

const resolveSubpath = (specifier: string, from: string, setup: SeparationSetup): SeparationResolution => {
  const home = nearestFolder(dirname(from), SEPARATION_MANIFEST, setup.root)
  const table: Record<string, string[]> = {}
  for (const [key, value] of Object.entries(home === null ? {} : recordOf(readManifest(home).imports))) {
    const target = conditionTarget(value)
    if (home !== null && target !== null) table[key] = [resolve(home, target)]
  }
  const targets = mappedTargets(table, specifier)
  if (targets === null) return resolved(null, SEPARATION_REASONS.SUBPATH_UNKNOWN)
  return resolved(
    targets.map(resolveFile).find((file) => file !== null) ?? null,
    SEPARATION_REASONS.SUBPATH_MISSING,
  )
}

export const resolveImport = (
  specifier: string,
  from: string,
  setup: SeparationSetup,
): SeparationResolution => {
  if (Object.hasOwn(setup.alias, specifier)) return resolveAlias(setup.alias[specifier], setup)
  if (isPath(specifier)) {
    return resolved(resolveFile(resolve(dirname(from), specifier)), SEPARATION_REASONS.PATH_MISSING)
  }
  const tsconfig = nearestTsconfig(dirname(from), setup)
  const mapped = tsconfig === null ? null : mappedTargets(tsconfig.paths, specifier)
  const file = mapped?.map(resolveFile).find((target) => target !== null) ?? null
  if (file !== null) return resolved(file, SEPARATION_REASONS.PATHS_MISSING)
  if (specifier.startsWith(SEPARATION_SUBPATH_PREFIX)) return resolveSubpath(specifier, from, setup)
  const based =
    tsconfig === null || tsconfig.baseUrl === null ? null : resolveFile(join(tsconfig.baseUrl, specifier))
  if (based !== null) return resolved(based, SEPARATION_REASONS.PATH_MISSING)
  const resolution = resolvePackage(specifier, from, setup)
  return mapped !== null && resolution.problem !== null
    ? resolved(null, SEPARATION_REASONS.PATHS_MISSING)
    : resolution
}
