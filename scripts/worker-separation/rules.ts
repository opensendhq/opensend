import { join, posix } from 'node:path'

import {
  SEPARATION_CHAIN_JOIN,
  SEPARATION_MESSAGES,
  SEPARATION_RULE_NAMES,
  SEPARATION_SHARED_LISTS,
  SEPARATION_SIDES,
} from '@/worker-separation/constants'
import { idOf, isFile, isRepositorySource, realOf } from '@/worker-separation/files'
import type {
  SeparationProblem,
  SeparationRule,
  SeparationRuleSet,
  SeparationScope,
  SeparationSharedFile,
  SeparationSide,
  SeparationWorker,
} from '@/worker-separation/types'
import { chainTo } from '@/worker-separation/walk'

const folderOf = (worker: SeparationWorker, root: string): string =>
  `${idOf(realOf(worker.config.folder), root)}${posix.sep}`

const otherFolders = (side: SeparationSide, workers: SeparationWorker[], root: string): string[] => {
  const own = workers.filter((worker) => worker.side === side).map((worker) => folderOf(worker, root))
  const others = workers
    .filter((worker) => worker.side !== side)
    .map((worker) => folderOf(worker, root))
    .filter((folder) => !own.some((home) => home.startsWith(folder) || folder.startsWith(home)))
  return [...new Set(others)]
}

export const scopeFor = (
  side: SeparationSide,
  workers: SeparationWorker[],
  root: string,
  rules: SeparationRuleSet,
): SeparationScope =>
  side === SEPARATION_SIDES.ADMIN
    ? {
        name: SEPARATION_RULE_NAMES.PRODUCT_ONLY,
        breach: SEPARATION_MESSAGES.PRODUCT_BREACH,
        rules: rules.productOnly,
        own: rules.adminOnly,
        shared: rules.sharedWithAdmin,
        folders: otherFolders(side, workers, root),
      }
    : {
        name: SEPARATION_RULE_NAMES.ADMIN_ONLY,
        breach: SEPARATION_MESSAGES.ADMIN_BREACH,
        rules: rules.adminOnly,
        own: [],
        shared: rules.sharedWithProduct,
        folders: otherFolders(side, workers, root),
      }

export const toolScope = (rules: SeparationRuleSet): SeparationScope => ({
  name: SEPARATION_RULE_NAMES.TOOL_ONLY,
  breach: SEPARATION_MESSAGES.TOOL_BREACH,
  rules: rules.toolOnly,
  own: [],
  shared: [],
  folders: [],
})

export const matchRule = (id: string, scope: SeparationScope): string | null => {
  if (scope.shared.some((entry) => entry.file === id)) return null
  const folder = scope.folders.find((prefix) => id.startsWith(prefix))
  if (folder !== undefined) return `${SEPARATION_MESSAGES.OTHER_SIDE_PACKAGE}, ${folder}`
  if (scope.own.some((rule) => rule.pattern.test(id))) return null
  return scope.rules.find((rule) => rule.pattern.test(id))?.label ?? null
}

export const crossings = (
  worker: SeparationWorker,
  scope: SeparationScope,
  root: string,
): SeparationProblem[] => {
  const { files, imports } = worker.walk
  const labelOf = (file: string): string | null => matchRule(idOf(file, root), scope)
  const problem = (file: string, label: string, chain: string): SeparationProblem => ({
    worker: worker.name,
    rule: scope.name,
    file: idOf(file, root),
    detail: `${scope.breach} (${label})`,
    chain,
  })
  const found = new Map<string, SeparationProblem>()
  const more = new Map<string, number>()
  const add = (file: string, label: string, chain: string): void => {
    if (found.has(file)) more.set(file, (more.get(file) ?? 0) + 1)
    else found.set(file, problem(file, label, chain))
  }
  for (const [file, from] of files) {
    const label = from === null || !files.has(from) ? labelOf(file) : null
    if (label !== null) add(file, label, chainTo(worker.walk, file, root))
  }
  for (const [importer, targets] of imports) {
    if (labelOf(importer) !== null) continue
    for (const target of targets) {
      const label = labelOf(target)
      if (label === null) continue
      add(target, label, `${chainTo(worker.walk, importer, root)}${SEPARATION_CHAIN_JOIN}${idOf(target, root)}`)
    }
  }
  return [...found].map(([file, crossing]) => {
    const others = more.get(file) ?? 0
    return others === 0
      ? crossing
      : { ...crossing, chain: `${crossing.chain} (${SEPARATION_MESSAGES.MORE_IMPORTS}: ${others})` }
  })
}

export const unfollowedProblems = (worker: SeparationWorker, root: string): SeparationProblem[] =>
  worker.walk.unfollowed.map(({ file, specifier, reason }) => ({
    worker: worker.name,
    rule: SEPARATION_RULE_NAMES.UNFOLLOWED,
    file: idOf(file, root),
    detail: specifier === '' ? reason : `${reason} (${specifier})`,
    chain: worker.walk.files.has(file) ? chainTo(worker.walk, file, root) : '',
  }))

export const walkedIds = (worker: SeparationWorker, root: string): string[] =>
  [...worker.walk.files.keys()].filter((file) => isRepositorySource(file, root)).map((file) => idOf(file, root))

export const floorProblems = (
  workers: SeparationWorker[],
  root: string,
  rules: SeparationRuleSet,
): SeparationProblem[] =>
  rules.floors.flatMap((floor) => {
    const walked = workers.filter((worker) => worker.name === floor.worker)
    const reached = new Set(walked.flatMap((worker) => walkedIds(worker, root)))
    const problem = (file: string, detail: string): SeparationProblem => ({
      worker: floor.worker,
      rule: SEPARATION_RULE_NAMES.FLOOR,
      file,
      detail,
      chain: '',
    })
    const missed = floor.files
      .filter((file) => !reached.has(file))
      .map((file) =>
        problem(
          file,
          walked.length === 0 ? SEPARATION_MESSAGES.FLOOR_UNWALKED : SEPARATION_MESSAGES.FLOOR_MISSED,
        ),
      )
    if (walked.length === 0 || reached.size >= floor.least) return missed
    return [
      ...missed,
      problem(`${reached.size} of ${floor.least}`, SEPARATION_MESSAGES.FLOOR_FEW),
    ]
  })

const sharedDetail = (
  entry: SeparationSharedFile,
  rules: SeparationRule[],
  reached: Set<string>,
  root: string,
  unreached: string,
): string | null => {
  if (!isFile(join(root, entry.file))) return SEPARATION_MESSAGES.SHARED_MISSING
  if (entry.reason.trim() === '') return SEPARATION_MESSAGES.SHARED_NO_REASON
  if (!rules.some((rule) => rule.pattern.test(entry.file))) return SEPARATION_MESSAGES.SHARED_UNRULED
  return reached.has(entry.file) ? null : unreached
}

export const sharedProblems = (
  side: SeparationSide,
  reached: Set<string>,
  root: string,
  unreached: string,
  rules: SeparationRuleSet,
): SeparationProblem[] => {
  const admin = side === SEPARATION_SIDES.ADMIN
  const list = admin ? SEPARATION_SHARED_LISTS.ADMIN : SEPARATION_SHARED_LISTS.PRODUCT
  const shared = admin ? rules.sharedWithAdmin : rules.sharedWithProduct
  const forbidding = admin ? rules.productOnly : rules.adminOnly
  return shared.flatMap((entry) => {
    const detail = sharedDetail(entry, forbidding, reached, root, unreached)
    return detail === null
      ? []
      : [{ worker: list, rule: SEPARATION_RULE_NAMES.SHARED, file: entry.file, detail, chain: '' }]
  })
}
