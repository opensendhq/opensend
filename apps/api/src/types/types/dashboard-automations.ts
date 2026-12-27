import type {
  DashboardAiModels,
  DashboardAutomationCounts,
  DashboardAutomationPauseReasons,
  DashboardAutomationReentries,
  DashboardAutomationRow,
  DashboardAutomationRunRow,
  DashboardAutomationSession,
  DashboardAutomationStatuses,
  DashboardAutomationStepKinds,
  DashboardAutomationTriggerKinds,
  DashboardCapActions,
  DashboardCapScopes,
  DashboardConditionEmailStatuses,
  DashboardConditionKinds,
  DashboardConditionMatches,
  DashboardConditionOperators,
  DashboardDurationUnits,
  DashboardEventFieldTypes,
  DashboardPauseModes,
  DashboardProblemCodes,
  DashboardRunReasons,
  DashboardRunStatuses,
  DashboardScheduleIntervals,
  DashboardStepCounts,
  DashboardStepMoves,
  DashboardStepOutcomes,
  DashboardSystemEvents,
  DashboardWeekdays,
} from '#api/types/interfaces/dashboard-automations'

export type DashboardAutomationStatus =
  DashboardAutomationStatuses[keyof DashboardAutomationStatuses]

export type DashboardRunWalk = (
  session: DashboardAutomationSession,
  run: DashboardAutomationRunRow,
) => Promise<DashboardAutomationRunRow>

export type DashboardAutomationTriggerKind =
  DashboardAutomationTriggerKinds[keyof DashboardAutomationTriggerKinds]

export type DashboardSystemEvent = DashboardSystemEvents[keyof DashboardSystemEvents]

export type DashboardAutomationStepKind =
  DashboardAutomationStepKinds[keyof DashboardAutomationStepKinds]

export type DashboardDurationUnit = DashboardDurationUnits[keyof DashboardDurationUnits]

export type DashboardWeekday = DashboardWeekdays[keyof DashboardWeekdays]

export type DashboardScheduleInterval =
  DashboardScheduleIntervals[keyof DashboardScheduleIntervals]

export type DashboardConditionKind = DashboardConditionKinds[keyof DashboardConditionKinds]

export type DashboardConditionOperator =
  DashboardConditionOperators[keyof DashboardConditionOperators]

export type DashboardConditionMatch = DashboardConditionMatches[keyof DashboardConditionMatches]

export type DashboardConditionEmailStatus =
  DashboardConditionEmailStatuses[keyof DashboardConditionEmailStatuses]

export type DashboardAutomationReentry =
  DashboardAutomationReentries[keyof DashboardAutomationReentries]

export type DashboardPauseMode = DashboardPauseModes[keyof DashboardPauseModes]

export type DashboardCapScope = DashboardCapScopes[keyof DashboardCapScopes]

export type DashboardCapAction = DashboardCapActions[keyof DashboardCapActions]

export type DashboardAiModel = DashboardAiModels[keyof DashboardAiModels]

export type DashboardAutomationResumed = Pick<
  DashboardAutomationRow,
  'status' | 'pauseMode' | 'pausedReason' | 'pausedDetail'
>

export type DashboardAutomationPauseReason =
  DashboardAutomationPauseReasons[keyof DashboardAutomationPauseReasons]

export type DashboardRunStatus = DashboardRunStatuses[keyof DashboardRunStatuses]

export type DashboardRunReason = DashboardRunReasons[keyof DashboardRunReasons]

export type DashboardStepOutcome = DashboardStepOutcomes[keyof DashboardStepOutcomes]

export type DashboardProblemCode = DashboardProblemCodes[keyof DashboardProblemCodes]

export type DashboardEventFieldType = DashboardEventFieldTypes[keyof DashboardEventFieldTypes]

export type DashboardStepMove = DashboardStepMoves[keyof DashboardStepMoves]

export type DashboardStepCounter = keyof DashboardStepCounts

export type DashboardAutomationCounter = keyof DashboardAutomationCounts
