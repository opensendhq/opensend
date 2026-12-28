import type {
  DashboardInboundBodyCauses,
  DashboardInboundDispositions,
  DashboardInboundFaults,
  DashboardInboundFetchFailure,
  DashboardInboundFetchedFile,
  DashboardInboundFileCauses,
  DashboardInboundFileStates,
  DashboardInboundRawOutcomes,
  DashboardSenderChecks,
} from '#api/types/interfaces/dashboard-inbound'

export type DashboardInboundFileState = DashboardInboundFileStates[keyof DashboardInboundFileStates]

export type DashboardInboundFileCause = DashboardInboundFileCauses[keyof DashboardInboundFileCauses]

export type DashboardInboundBodyCause = DashboardInboundBodyCauses[keyof DashboardInboundBodyCauses]

export type DashboardInboundDisposition =
  DashboardInboundDispositions[keyof DashboardInboundDispositions]

export type DashboardInboundRawOutcome =
  DashboardInboundRawOutcomes[keyof DashboardInboundRawOutcomes]

export type DashboardSenderCheck = DashboardSenderChecks[keyof DashboardSenderChecks]

export type DashboardInboundFault = DashboardInboundFaults[keyof DashboardInboundFaults]

export type DashboardInboundFetched = DashboardInboundFetchedFile | DashboardInboundFetchFailure

export type DashboardFileFetch = (url: string, timeoutMs: number) => Promise<DashboardInboundFetched>
