import { dirname, isAbsolute, join, resolve } from 'node:path'

import {
  SEPARATION_PACKAGE_NAME,
  SEPARATION_PACKAGE_ROOT,
  SEPARATION_REASONS,
  SEPARATION_RELATIVE_IMPORT,
  SEPARATION_TSCONFIG,
} from '@/worker-separation/constants'
import { installedFolder, nearestFolder, readJson, recordOf } from '@/worker-separation/files'
import { packageEntry, resolveFile } from '@/worker-separation/packages'
import type {
  SeparationSetup,
  SeparationTsconfig,
  SeparationTsconfigFile,
  SeparationTsconfigOptions,
} from '@/worker-separation/types'

const optionsOf = (file: string): SeparationTsconfigOptions =>
  (recordOf(readJson(file).value) as SeparationTsconfigFile).compilerOptions ?? {}

const extendedFile = (target: string, file: string, setup: SeparationSetup): string | null => {
  if (SEPARATION_RELATIVE_IMPORT.test(target) || isAbsolute(target)) {
    return resolveFile(resolve(dirname(file), target))
  }
  const name = SEPARATION_PACKAGE_NAME.exec(target)?.[1] ?? target
  const home = Object.hasOwn(setup.packages, name)
    ? setup.packages[name]
    : installedFolder(name, file, setup.root)
  if (home === null) return null
  const rest = target.slice(name.length)
  return (
    packageEntry(home, `${SEPARATION_PACKAGE_ROOT}${rest}`) ??
    resolveFile(join(home, rest || SEPARATION_TSCONFIG))
  )
}

const inheritedProblem = (
  file: string,
  own: SeparationTsconfigOptions,
  setup: SeparationSetup,
  seen: string[],
): string | null => {
  const config = recordOf(readJson(file).value) as SeparationTsconfigFile
  for (const target of [config.extends ?? []].flat()) {
    const parent = extendedFile(target, file, setup)
    if (parent === null || seen.includes(parent)) return SEPARATION_REASONS.TSCONFIG_EXTENDS_MISSING
    if (readJson(parent).problem !== null) return SEPARATION_REASONS.TSCONFIG_EXTENDS_MISSING
    const options = optionsOf(parent)
    const bringsPaths = own.paths === undefined && options.paths !== undefined
    const bringsBaseUrl = own.baseUrl === undefined && options.baseUrl !== undefined
    if (bringsPaths || bringsBaseUrl) return SEPARATION_REASONS.TSCONFIG_INHERITS
    const above = inheritedProblem(parent, own, setup, [...seen, parent])
    if (above !== null) return above
  }
  return null
}

export const readTsconfig = (folder: string, setup: SeparationSetup): SeparationTsconfig => {
  const file = join(folder, SEPARATION_TSCONFIG)
  const parsed = readJson(file)
  const options = (recordOf(parsed.value) as SeparationTsconfigFile).compilerOptions ?? {}
  const baseUrl = typeof options.baseUrl === 'string' ? resolve(folder, options.baseUrl) : null
  const paths: Record<string, string[]> = {}
  for (const [pattern, targets] of Object.entries(recordOf(options.paths))) {
    paths[pattern] = (Array.isArray(targets) ? targets : [])
      .filter((target) => typeof target === 'string')
      .map((target) => resolve(baseUrl ?? folder, target))
  }
  return {
    file,
    baseUrl,
    paths,
    problem:
      parsed.problem === null
        ? inheritedProblem(file, options, setup, [file])
        : SEPARATION_REASONS.TSCONFIG_UNPARSED,
  }
}

export const nearestTsconfig = (folder: string, setup: SeparationSetup): SeparationTsconfig | null => {
  const known = setup.tsconfigs.get(folder)
  if (known !== undefined) return known
  const home = nearestFolder(folder, SEPARATION_TSCONFIG, setup.root)
  const tsconfig = home === null ? null : (setup.tsconfigs.get(home) ?? readTsconfig(home, setup))
  setup.tsconfigs.set(folder, tsconfig)
  if (home !== null) setup.tsconfigs.set(home, tsconfig)
  return tsconfig
}
