import type { TrpcOutputAnnotationTree } from '#api/types/types/trpc'

export interface TrpcOutputAnnotations {
  UNDEFINED: 'undefined'
  DATE: 'Date'
}

export interface TrpcOutputWalk {
  json: unknown
  annotations: TrpcOutputAnnotationTree
}

export interface TrpcOutputMeta {
  values?: TrpcOutputAnnotationTree
  referentialEqualities?: Record<string, string[]>
}

export interface TrpcOutputVisit {
  parent: TrpcOutputVisit | null
  key: string
  order: number
  walked: TrpcOutputWalk | undefined
  done: boolean
  repeats: string[][] | undefined
}

export interface TrpcOutputWalkState {
  visits: Map<unknown, TrpcOutputVisit>
  repeated: TrpcOutputVisit[]
  count: number
}

export interface SerializedTrpcOutput {
  json: unknown
  meta?: TrpcOutputMeta
}
