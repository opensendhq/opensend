import type { RequestScope } from '@/ts/core/RequestScope'

export type SendScope = RequestScope & {
    idempotencyKey?: string
}