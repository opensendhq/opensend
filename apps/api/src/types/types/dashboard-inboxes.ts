import type {
  DashboardAgentFolders,
  DashboardDraftKinds,
  DashboardDraftStates,
  DashboardInboxActions,
  DashboardInboxDirections,
  DashboardInboxFind,
  DashboardInboxFlags,
  DashboardInboxFolders,
  DashboardInboxMoves,
  DashboardInboxSources,
  DashboardInboxSteps,
  DashboardInboxTones,
  DashboardThreadQueryKeys,
  DashboardWritingKinds,
  DashboardWritingOutcomes,
} from '#api/types/interfaces/dashboard-inboxes'

export type DashboardInboxFolder = DashboardInboxFolders[keyof DashboardInboxFolders]

export type DashboardInboxMove = DashboardInboxMoves[keyof DashboardInboxMoves]

export type DashboardInboxDirection = DashboardInboxDirections[keyof DashboardInboxDirections]

export type DashboardInboxTone = DashboardInboxTones[keyof DashboardInboxTones]

export type DashboardInboxAction = DashboardInboxActions[keyof DashboardInboxActions]

export type DashboardInboxSource = DashboardInboxSources[keyof DashboardInboxSources]

export type DashboardInboxFlag = DashboardInboxFlags[keyof DashboardInboxFlags]

export type DashboardInboxStep = DashboardInboxSteps[keyof DashboardInboxSteps]

export type DashboardDraftKind = DashboardDraftKinds[keyof DashboardDraftKinds]

export type DashboardDraftState = DashboardDraftStates[keyof DashboardDraftStates]

export type DashboardThreadPersonKey = keyof DashboardInboxFind

export type DashboardThreadQueryKey = DashboardThreadQueryKeys[keyof DashboardThreadQueryKeys]

export type DashboardAgentFolder = DashboardAgentFolders[keyof DashboardAgentFolders]

export type DashboardWritingKind = DashboardWritingKinds[keyof DashboardWritingKinds]

export type DashboardWritingOutcome = DashboardWritingOutcomes[keyof DashboardWritingOutcomes]
