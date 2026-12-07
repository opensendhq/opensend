import { compareBundles } from '@/worker-separation/bundle'
import {
  configProblems,
  findWorkerConfigs,
  readWorkerConfig,
  repositoryFiles,
  workerEntries,
} from '@/worker-separation/configs'
import {
  SEPARATION_MESSAGES,
  SEPARATION_NO_WORKER,
  SEPARATION_RULE_NAMES,
  SEPARATION_SIDES,
} from '@/worker-separation/constants'
import { isFolder, realOf } from '@/worker-separation/files'
import { workspacePackages } from '@/worker-separation/packages'
import { formatProblem, listLines, summaryLine, workerLines } from '@/worker-separation/report'
import {
  crossings,
  floorProblems,
  scopeFor,
  sharedProblems,
  toolScope,
  unfollowedProblems,
  walkedIds,
} from '@/worker-separation/rules'
import { scriptProblems } from '@/worker-separation/scripts'
import type {
  SeparationComparison,
  SeparationOptions,
  SeparationProblem,
  SeparationReport,
  SeparationRuleSet,
  SeparationRun,
  SeparationShared,
  SeparationSide,
  SeparationWorker,
} from '@/worker-separation/types'
import { walkFrom } from '@/worker-separation/walk'

export const checkSeparation = (folder: string, rules: SeparationRuleSet): SeparationReport => {
  if (!isFolder(folder)) {
    return {
      root: folder,
      workers: [],
      problems: [
        {
          worker: SEPARATION_NO_WORKER,
          rule: SEPARATION_RULE_NAMES.CONFIG,
          file: folder,
          detail: SEPARATION_MESSAGES.ROOT,
          chain: '',
        },
      ],
    }
  }
  const root = realOf(folder)
  const files = repositoryFiles(root)
  const configs = findWorkerConfigs(files).map((path) => readWorkerConfig(path, root))
  const shared: SeparationShared = {
    root,
    packages: workspacePackages(root),
    tsconfigs: new Map(),
    sources: new Map(),
  }
  const workers: SeparationWorker[] = configs
    .filter((config) => workerEntries(config).length > 0)
    .map((config) => ({
      name: config.name,
      config,
      side: rules.admin.includes(config.name) ? SEPARATION_SIDES.ADMIN : SEPARATION_SIDES.PRODUCT,
      walk: walkFrom(workerEntries(config), { ...shared, folder: config.folder, alias: config.alias }),
    }))
  return {
    root,
    workers,
    problems: [
      ...configProblems(configs, rules),
      ...scriptProblems(files, configs, root),
      ...workers.flatMap((worker) => unfollowedProblems(worker, root)),
      ...workers.flatMap((worker) =>
        crossings(worker, scopeFor(worker.side, workers, root, rules), root),
      ),
      ...workers.flatMap((worker) => crossings(worker, toolScope(rules), root)),
      ...floorProblems(workers, root, rules),
    ],
  }
}

const heldBy = (
  side: SeparationSide,
  report: SeparationReport,
  comparison: SeparationComparison | null,
): Set<string> =>
  new Set(
    report.workers.flatMap((worker, index) => {
      if (worker.side !== side) return []
      const bundle = comparison?.bundles[index]
      return bundle?.compared ? bundle.held : walkedIds(worker, report.root)
    }),
  )

export const sharedListProblems = (
  report: SeparationReport,
  comparison: SeparationComparison | null,
  rules: SeparationRuleSet,
): SeparationProblem[] => {
  if (report.workers.length === 0) return []
  const unreached =
    comparison === null ? SEPARATION_MESSAGES.SHARED_UNREACHED : SEPARATION_MESSAGES.SHARED_UNBUNDLED
  return [SEPARATION_SIDES.PRODUCT, SEPARATION_SIDES.ADMIN].flatMap((side) =>
    sharedProblems(side, heldBy(side, report, comparison), report.root, unreached, rules),
  )
}

export const runSeparation = async (
  options: SeparationOptions,
  rules: SeparationRuleSet,
): Promise<SeparationRun> => {
  const report = checkSeparation(options.root, rules)
  const comparison = options.static ? null : await compareBundles(report)
  const problems = [
    ...report.problems,
    ...(comparison?.problems ?? []),
    ...sharedListProblems(report, comparison, rules),
  ]
  return {
    code: problems.length === 0 ? 0 : 1,
    lines: [
      ...problems.map(formatProblem),
      ...(options.list ? listLines(report, rules) : []),
      ...workerLines(report, comparison),
      summaryLine(report, problems.length, comparison),
    ],
  }
}
