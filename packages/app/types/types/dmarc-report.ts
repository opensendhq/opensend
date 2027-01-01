import type {
  DmarcAdviceIds,
  DmarcCheckStates,
  DmarcDispositions,
  DmarcFileErrors,
  DmarcForms,
  DmarcRowKinds,
} from '@/types/interfaces/dmarc-report'

export type DmarcForm = DmarcForms[keyof DmarcForms]

export type DmarcDisposition = DmarcDispositions[keyof DmarcDispositions]

export type DmarcCheckState = DmarcCheckStates[keyof DmarcCheckStates]

export type DmarcRowKind = DmarcRowKinds[keyof DmarcRowKinds]

export type DmarcAdviceId = DmarcAdviceIds[keyof DmarcAdviceIds]

export type DmarcFileError = DmarcFileErrors[keyof DmarcFileErrors]

export type DmarcFileBytes = Uint8Array<ArrayBuffer>
