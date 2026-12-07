import { readFileSync } from 'node:fs'
import { dirname, extname, sep } from 'node:path'

import {
  SEPARATION_CHAIN_JOIN,
  SEPARATION_CODE_EXTENSIONS,
  SEPARATION_DATA_EXTENSIONS,
  SEPARATION_ENCODING,
  SEPARATION_REASONS,
} from '@/worker-separation/constants'
import { idOf } from '@/worker-separation/files'
import { readImports } from '@/worker-separation/imports'
import { resolveImport } from '@/worker-separation/resolve'
import { nearestTsconfig } from '@/worker-separation/tsconfigs'
import type {
  SeparationEntry,
  SeparationImport,
  SeparationSetup,
  SeparationWalk,
} from '@/worker-separation/types'

const isReadable = (file: string, walk: SeparationWalk, setup: SeparationSetup): boolean => {
  const extension = extname(file)
  const outside = !file.startsWith(`${setup.root}${sep}`)
  const code = SEPARATION_CODE_EXTENSIONS.includes(extension)
  if (outside) walk.unfollowed.push({ file, specifier: '', reason: SEPARATION_REASONS.OUTSIDE })
  else if (!code && !SEPARATION_DATA_EXTENSIONS.includes(extension)) {
    walk.unfollowed.push({ file, specifier: '', reason: SEPARATION_REASONS.UNREADABLE })
  }
  return !outside && code
}

const importsOf = (file: string, setup: SeparationSetup): SeparationImport[] => {
  const known = setup.sources.get(file)
  if (known !== undefined) return known
  const imports = readImports(file, readFileSync(file, SEPARATION_ENCODING))
  setup.sources.set(file, imports)
  return imports
}

const followFile = (file: string, walk: SeparationWalk, setup: SeparationSetup): string[] => {
  if (!isReadable(file, walk, setup)) return []
  const tsconfig = nearestTsconfig(dirname(file), setup)
  const targets: string[] = []
  if (
    tsconfig !== null &&
    tsconfig.problem !== null &&
    !walk.unfollowed.some((entry) => entry.file === tsconfig.file)
  ) {
    walk.unfollowed.push({ file: tsconfig.file, specifier: '', reason: tsconfig.problem })
  }
  for (const { specifier, problem } of importsOf(file, setup)) {
    const resolution =
      problem === null ? resolveImport(specifier, file, setup) : { file: null, name: null, problem }
    if (resolution.name !== null) walk.packages.add(resolution.name)
    if (resolution.problem !== null) {
      walk.unfollowed.push({ file, specifier, reason: resolution.problem })
    }
    if (resolution.file !== null && !targets.includes(resolution.file)) targets.push(resolution.file)
  }
  return targets
}

export const walkFrom = (entries: SeparationEntry[], setup: SeparationSetup): SeparationWalk => {
  const walk: SeparationWalk = {
    files: new Map(),
    imports: new Map(),
    packages: new Set(),
    unfollowed: [],
  }
  for (const entry of entries) {
    if (!walk.files.has(entry.file)) walk.files.set(entry.file, entry.from)
  }
  const queue = [...walk.files.keys()]
  for (let file = queue.shift(); file !== undefined; file = queue.shift()) {
    const targets = followFile(file, walk, setup)
    walk.imports.set(file, targets)
    for (const target of targets) {
      if (walk.files.has(target)) continue
      walk.files.set(target, file)
      queue.push(target)
    }
  }
  return walk
}

export const chainTo = (walk: SeparationWalk, file: string, root: string): string => {
  const chain = [idOf(file, root)]
  for (let parent = walk.files.get(file); parent; parent = walk.files.get(parent)) {
    chain.unshift(walk.files.has(parent) ? idOf(parent, root) : parent)
  }
  return chain.join(SEPARATION_CHAIN_JOIN)
}
