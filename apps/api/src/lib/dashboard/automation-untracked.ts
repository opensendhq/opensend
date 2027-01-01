import {
  DASHBOARD_BRANCHES_FIELD,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_CONDITIONS_FIELD,
  DASHBOARD_PROBLEM_CODES,
  DASHBOARD_SETTINGS_EXIT_FIELD,
  DASHBOARD_TRIGGER_EVENT_FIELD,
  DASHBOARD_UNTRACKED_EVENTS,
  DASHBOARD_UNTRACKED_STATUSES,
  dashboardProblemUntracked,
} from '#api/constants/dashboard-automations'
import type {
  DashboardAutomationDefinition,
  DashboardAutomationProblem,
  DashboardAutomationStep,
  DashboardCondition,
  DashboardConditionLeaf,
} from '#api/types/interfaces/dashboard-automations'

const isUntracked = (event: string | undefined): boolean =>
  event !== undefined && DASHBOARD_UNTRACKED_EVENTS.includes(event)

const asksForOne = ({ kind, status, event }: DashboardConditionLeaf): boolean =>
  kind === DASHBOARD_CONDITION_KINDS.EMAIL
    ? status !== undefined && DASHBOARD_UNTRACKED_STATUSES.includes(status)
    : isUntracked(event)

const askForOne = (conditions: DashboardCondition[] | undefined): boolean =>
  (conditions ?? []).some((each) => asksForOne(each) || (each.conditions ?? []).some(asksForOne))

const fieldOf = ({ event, conditions, branches }: DashboardAutomationStep): string | null => {
  if (isUntracked(event)) return 'event'
  if (askForOne(conditions)) return DASHBOARD_CONDITIONS_FIELD
  return (branches ?? []).some((branch) => askForOne(branch.conditions))
    ? DASHBOARD_BRANCHES_FIELD
    : null
}

export const untrackedProblems = (
  { trigger, settings, steps }: DashboardAutomationDefinition,
  service: string | null,
): DashboardAutomationProblem[] => {
  if (service === null) return []
  const problemAt = (step: string | null, field: string): DashboardAutomationProblem => ({
    code: DASHBOARD_PROBLEM_CODES.INVALID,
    step,
    field,
    message: dashboardProblemUntracked(service),
    blocking: false,
  })
  return [
    ...(isUntracked(trigger.event) ? [problemAt(null, DASHBOARD_TRIGGER_EVENT_FIELD)] : []),
    ...(settings.exitOn.some(isUntracked) ? [problemAt(null, DASHBOARD_SETTINGS_EXIT_FIELD)] : []),
    ...steps.flatMap((step) => {
      const field = fieldOf(step)
      return field === null ? [] : [problemAt(step.id, field)]
    }),
  ]
}
