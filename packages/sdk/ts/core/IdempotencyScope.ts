import type { RequestScope } from '@/ts/core/RequestScope'

export type IdempotencyScope = RequestScope & {
    idempotencyKey?: string
}