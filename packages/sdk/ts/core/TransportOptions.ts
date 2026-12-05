import type { AccessTokenProvider } from '@/ts/core/AccessTokenProvider'
import type { FetchLike } from '@/ts/core/FetchLike'

export type TransportOptions = {
    apiKey?: string
    accessToken?: string | AccessTokenProvider
    baseUrl?: string
    fetch?: FetchLike
    maxRetries?: number
    timeoutMs?: number
    userAgent?: string
    headers?: Record<string, string>
    disableUpdateNotice?: boolean
}