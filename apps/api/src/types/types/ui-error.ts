import type { TRPCError } from '@trpc/server'

export type TrpcCode = ConstructorParameters<typeof TRPCError>[0]['code']
