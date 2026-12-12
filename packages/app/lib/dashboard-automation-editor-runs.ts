import {
  DASHBOARD_EDITOR_ISO_TIMES,
  DASHBOARD_EDITOR_OUTCOME_LABELS,
  DASHBOARD_EDITOR_RUN_END,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_RUN_ENDED_LABEL,
  DASHBOARD_EDITOR_RUN_ID_LABEL,
  DASHBOARD_EDITOR_RUN_NOT_YET,
  DASHBOARD_EDITOR_RUN_SOURCE_LABEL,
  DASHBOARD_EDITOR_RUN_STARTED_LABEL,
  DASHBOARD_EDITOR_RUN_VERSION_LABEL,
  DASHBOARD_EDITOR_RUN_WAKES_LABEL,
  editorOutcomeText,
  editorRunAt,
  editorWaitingUntil,
} from '@/constants/dashboard-automation-editor-copy'
import { DASHBOARD_RUN_REASON_LABELS } from '@/constants/dashboard-automation-text'
import { dashboardAgo, dashboardMoment } from '@/lib/dashboard-format'
import type { DashboardEditorRunRow } from '@/types/interfaces/dashboard-automation-editor'
import type {
  DashboardApiRun,
  DashboardApiRunStep,
  DashboardApiRunSummary,
} from '@/types/types/dashboard-api'
import { DASHBOARD_STEP_OUTCOMES } from '@repo/api/constants/dashboard-automations'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

export const editorMomentsIn = (text: string): string =>
  text.replace(DASHBOARD_EDITOR_ISO_TIMES, (moment) => dashboardMoment(moment))

export const editorRunStepText = (step: DashboardApiRunStep): string => {
  const label = DASHBOARD_EDITOR_OUTCOME_LABELS[step.outcome]?.()
  const [until] = step.detail.match(DASHBOARD_EDITOR_ISO_TIMES) ?? []
  return step.outcome === DASHBOARD_STEP_OUTCOMES.WAITING && until
    ? editorWaitingUntil(label, dashboardMoment(until))
    : editorOutcomeText(label, editorMomentsIn(step.detail))
}

const runWhere = (run: DashboardApiRunSummary, steps: Record<string, string>): string => {
  if (run.stepId) return editorRunAt(steps[run.stepId] ?? run.stepId)
  return run.reason ? DASHBOARD_RUN_REASON_LABELS[run.reason]?.() : DASHBOARD_EDITOR_RUN_END()
}

export const editorRunRowOf = (
  run: DashboardApiRunSummary,
  steps: Record<string, string>,
): DashboardEditorRunRow => ({
  id: run.id,
  email: run.email,
  status: run.status,
  where: runWhere(run, steps),
  source: run.source,
  started: dashboardAgo(run.startedAt),
  wakes: run.wakeAt ? dashboardMoment(run.wakeAt) : '',
  test: run.test,
})

export const editorRunFacts = (run: DashboardApiRun): PropertyListItem[] => [
  {
    id: 'started',
    label: DASHBOARD_EDITOR_RUN_STARTED_LABEL(),
    value: dashboardMoment(run.startedAt),
  },
  {
    id: 'ended',
    label: DASHBOARD_EDITOR_RUN_ENDED_LABEL(),
    value: run.finishedAt ? dashboardMoment(run.finishedAt) : DASHBOARD_EDITOR_RUN_NOT_YET(),
  },
  ...(run.wakeAt
    ? [
        {
          id: 'wakes',
          label: DASHBOARD_EDITOR_RUN_WAKES_LABEL(),
          value: dashboardMoment(run.wakeAt),
        },
      ]
    : []),
  { id: 'source', label: DASHBOARD_EDITOR_RUN_SOURCE_LABEL(), value: run.source, mono: true },
  { id: 'version', label: DASHBOARD_EDITOR_RUN_VERSION_LABEL(), value: String(run.version) },
  { id: 'id', label: DASHBOARD_EDITOR_RUN_ID_LABEL(), value: run.id, copy: run.id, field: true },
]
