import {
  SEPARATION_LABEL,
  SEPARATION_LIST_HEADINGS,
  SEPARATION_MESSAGES,
  SEPARATION_SIDES,
} from '@/worker-separation/constants'
import { walkedIds } from '@/worker-separation/rules'
import { secondsOf } from '@/worker-separation/startup'
import type {
  SeparationComparison,
  SeparationProblem,
  SeparationReport,
  SeparationRule,
  SeparationRuleSet,
  SeparationSide,
  SeparationStartup,
} from '@/worker-separation/types'

export const formatProblem = (problem: SeparationProblem): string => {
  const line = `${SEPARATION_LABEL} [${problem.rule}] ${problem.worker}: ${problem.file}: ${problem.detail}`
  return problem.chain === '' ? line : `${line}, reached through ${problem.chain}`
}

const startedPart = (startup: SeparationStartup | null): string => {
  if (startup === null) return ''
  return startup.started
    ? `, ${SEPARATION_MESSAGES.STARTED} ${secondsOf(startup.ms)} s`
    : `, ${SEPARATION_MESSAGES.NOT_STARTED}`
}

export const workerLines = (report: SeparationReport, comparison: SeparationComparison | null): string[] =>
  report.workers.map((worker, index) => {
    const walked = `${walkedIds(worker, report.root).length} ${SEPARATION_MESSAGES.WALKED}`
    const bundle = comparison?.bundles[index]
    const compared =
      bundle === undefined
        ? SEPARATION_MESSAGES.STATIC
        : bundle.compared
          ? `${SEPARATION_MESSAGES.COMPARED} (${bundle.held.length} files of the repository in it)`
          : SEPARATION_MESSAGES.BUNDLE_UNBUILT
    return `${SEPARATION_LABEL}: ${worker.name} (${worker.config.file}): ${walked}, ${compared}${startedPart(bundle?.startup ?? null)}`
  })

export const summaryLine = (
  report: SeparationReport,
  problems: number,
  comparison: SeparationComparison | null,
): string => {
  const walked =
    report.workers.length === 0
      ? SEPARATION_MESSAGES.NONE_WALKED
      : `${report.workers.length} Workers walked`
  const compared =
    comparison === null
      ? 'static only, the bundles were not compared'
      : `${comparison.bundles.filter((bundle) => bundle.compared).length} bundles compared, ${comparison.bundles.filter((bundle) => bundle.startup?.started === true).length} Workers started`
  if (problems === 0) return `${SEPARATION_LABEL}: ${walked}, ${compared}: ${SEPARATION_MESSAGES.PASSED}`
  const counted = `${problems} ${problems === 1 ? SEPARATION_MESSAGES.PROBLEM : SEPARATION_MESSAGES.PROBLEMS}`
  return `${SEPARATION_LABEL}: ${counted}, ${walked}, ${compared}. ${SEPARATION_MESSAGES.FAILED}`
}

const reachedBy = (side: SeparationSide, report: SeparationReport, rules: SeparationRule[]): string[] => {
  const ids = report.workers
    .filter((worker) => worker.side === side)
    .flatMap((worker) => walkedIds(worker, report.root))
  return [...new Set(ids)].filter((id) => rules.some((rule) => rule.pattern.test(id))).sort()
}

export const listLines = (report: SeparationReport, rules: SeparationRuleSet): string[] => {
  const sections: [string, string[]][] = [
    [SEPARATION_LIST_HEADINGS.ADMIN_ONLY, reachedBy(SEPARATION_SIDES.ADMIN, report, rules.adminOnly)],
    [
      SEPARATION_LIST_HEADINGS.SHARED_WITH_ADMIN,
      reachedBy(SEPARATION_SIDES.ADMIN, report, rules.productOnly),
    ],
    [
      SEPARATION_LIST_HEADINGS.SHARED_WITH_PRODUCT,
      reachedBy(SEPARATION_SIDES.PRODUCT, report, rules.adminOnly),
    ],
  ]
  return sections.flatMap(([heading, ids]) => [
    `${SEPARATION_LABEL}: ${heading} (${ids.length})`,
    ...ids.map((id) => `  ${id}`),
  ])
}
