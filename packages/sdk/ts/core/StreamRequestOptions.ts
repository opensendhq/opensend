import type { QueryValues } from '@/ts/core/QueryValues'

export type StreamRequestOptions = {
    query?: QueryValues
    headers?: Record<string, string>
    accept?: string
    signal?: AbortSignal
    apiKey?: string
    timeoutMs?: number
}