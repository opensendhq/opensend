import type { QueryValues } from '@/ts/core/QueryValues'
import type { RawBody } from '@/ts/core/RawBody'

export type RequestOptions = {
    method?: string
    query?: QueryValues
    body?: unknown
    raw?: RawBody
    contentType?: string
    signal?: AbortSignal
    apiKey?: string
    anonymous?: boolean
    idempotent?: boolean
    idempotencyKey?: string
    repeatable?: boolean
    accept?: string
    binary?: boolean
    timeoutMs?: number
}