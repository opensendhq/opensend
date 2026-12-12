import type {
  DashboardInboundFaults,
  DashboardInboundFetchFailure,
  DashboardInboundFetchedFile,
  DashboardInboundFileStates,
} from '#api/types/interfaces/dashboard-inbound'

export type DashboardInboundFileState = DashboardInboundFileStates[keyof DashboardInboundFileStates]

export type DashboardInboundFault = DashboardInboundFaults[keyof DashboardInboundFaults]

export type DashboardInboundFetched = DashboardInboundFetchedFile | DashboardInboundFetchFailure

export type DashboardFileFetch = (url: string, timeoutMs: number) => Promise<DashboardInboundFetched>
