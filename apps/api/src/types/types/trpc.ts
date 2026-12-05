import type { SerializedTrpcOutput, TrpcOutputAnnotations } from '#api/types/interfaces/trpc'
import type superjson from 'superjson'

export type TrpcOutputAnnotation = TrpcOutputAnnotations[keyof TrpcOutputAnnotations]

export type TrpcOutputAnnotationLeaf = TrpcOutputAnnotation[]

export type TrpcOutputAnnotationBranch = Record<string, TrpcOutputAnnotationLeaf>

export type TrpcOutputAnnotationTree = TrpcOutputAnnotationLeaf | TrpcOutputAnnotationBranch

export type TrpcSerializedOutput = SerializedTrpcOutput | ReturnType<typeof superjson.serialize>
