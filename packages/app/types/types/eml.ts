import type {
  EmlAlignments,
  EmlBodyStates,
  EmlErrors,
  EmlFindingIds,
  EmlLimits,
  EmlRisks,
  EmlSealKinds,
  EmlVerdicts,
} from '@/types/interfaces/eml'

export type EmlError = EmlErrors[keyof EmlErrors]

export type EmlLimit = EmlLimits[keyof EmlLimits]

export type EmlSealKind = EmlSealKinds[keyof EmlSealKinds]

export type EmlAlignment = EmlAlignments[keyof EmlAlignments]

export type EmlRisk = EmlRisks[keyof EmlRisks]

export type EmlBodyState = EmlBodyStates[keyof EmlBodyStates]

export type EmlVerdict = EmlVerdicts[keyof EmlVerdicts]

export type EmlFindingId = EmlFindingIds[keyof EmlFindingIds]

export type EmlResultText = (domain: string) => string
