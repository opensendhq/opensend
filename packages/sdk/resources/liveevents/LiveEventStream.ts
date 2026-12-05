import type { LiveEventResource, LiveEventStreamOptions, QueryValues, StreamRequestOptions, TransportStream } from '@/ts'

import type { LiveStreamTiming } from '@/data/constants/LiveEvents'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { NextmailApiError, NextmailNetworkError } from '@/core/Errors'
import Backoff from '@/core/transport/Backoff'
import EventStreamReader from '@/core/transport/EventStreamReader'
import Sleep from '@/core/transport/Sleep'

import {
    CONTENT_TYPES,
    ERROR_CODES,
    ERROR_TYPES,
    HEADER_KEYS,
    LIST_SEPARATOR,
    LIVE_STREAM_EVENTS,
    MEDIA_TYPE_PARAMETER_SEPARATOR,
    QUERY_KEYS
} from '@/data/runtime'

import LiveEventOf from '@/resources/liveevents/LiveEventOf'

const StreamQuery = (options: LiveEventStreamOptions): QueryValues => ({
    [QUERY_KEYS.TYPES]: options.types?.length ? options.types.join(LIST_SEPARATOR) : undefined,
    [QUERY_KEYS.ADDRESS]: options.address
})

const StreamRequest = (options: LiveEventStreamOptions, query: QueryValues, resumeId: string): StreamRequestOptions => ({
    query,
    headers: resumeId.length > 0 ? { [HEADER_KEYS.LAST_EVENT_ID]: resumeId } : undefined,
    accept: CONTENT_TYPES.EVENT_STREAM,
    signal: options.signal,
    apiKey: options.apiKey
})

const MediaType = (response: Response): string =>
    (response.headers.get(HEADER_KEYS.CONTENT_TYPE) ?? '').split(MEDIA_TYPE_PARAMETER_SEPARATOR)[0].trim().toLowerCase()

const NotAnEventStream = (response: Response): NextmailApiError => new NextmailApiError({
    message: `The API answered ${response.status} with ${MediaType(response) || 'no content type'} where an event stream was expected.`,
    status: response.status,
    type: ERROR_TYPES.API_ERROR,
    code: ERROR_CODES.UNRECOGNISED_RESPONSE,
    requestId: response.headers.get(HEADER_KEYS.REQUEST_ID) ?? undefined
})

const Retryable = (error: unknown): boolean =>
    error instanceof NextmailNetworkError || (error instanceof NextmailApiError && (error.isRetryable || error.isServerError))

const RetryDelay = (failures: number, timing: LiveStreamTiming, retryAfterSeconds?: number): number => {
    const backoff = Backoff(failures, timing.BASE_BACKOFF_MS, timing.MAX_BACKOFF_MS)

    if (retryAfterSeconds === undefined) return backoff

    return Math.max(backoff, Math.min(retryAfterSeconds * 1000, timing.MAX_RETRY_AFTER_MS))
}

const Waited = async (ms: number, signal: AbortSignal | undefined): Promise<boolean> => {
    if (ms > 0) {
        try {
            await Sleep(ms, signal)
        }

        catch {
            return false
        }
    }

    return signal?.aborted !== true
}

const LiveEventStream = async function* (transport: Transport, options: LiveEventStreamOptions, timing: LiveStreamTiming): AsyncGenerator<LiveEventResource, void, undefined> {
    const signal = options.signal
    const query = StreamQuery(options)

    let resumeId = options.lastEventId ?? ''
    let retryMs = Math.min(timing.DEFAULT_RETRY_MS, timing.MAX_BACKOFF_MS)
    let failures = 0
    let delay = 0

    while (await Waited(delay, signal)) {
        const startedAt = Date.now()

        let connection: TransportStream

        try {
            connection = await transport.stream(API_PATHS.LIVE_EVENTS, StreamRequest(options, query, resumeId))
        }

        catch (error) {
            if (signal?.aborted) return
            if (!Retryable(error)) throw error

            delay = RetryDelay(failures, timing, error instanceof NextmailApiError ? error.retryAfterSeconds : undefined)
            failures += 1
            continue
        }

        let failed = false

        try {
            if (MediaType(connection.response) !== CONTENT_TYPES.EVENT_STREAM) throw NotAnEventStream(connection.response)

            failures = 0

            const reader = EventStreamReader(connection.response, timing.IDLE_TIMEOUT_MS, connection.close)

            let ended = false

            while (!ended) {
                const read = await reader.Next()

                for (const record of read.records) {
                    if (record.retry !== null) retryMs = Math.min(record.retry, timing.MAX_BACKOFF_MS)
                    if (record.id !== null) resumeId = record.id
                    if (record.data === null) continue

                    if (record.event === LIVE_STREAM_EVENTS.END) {
                        ended = true
                        break
                    }

                    const event = LiveEventOf(record, resumeId)

                    if (event !== null) yield event
                }

                if (read.done) {
                    failed = read.failed
                    ended = true
                }
            }
        }

        finally {
            connection.close()
        }

        if (signal?.aborted) return

        delay = failed ? RetryDelay(failures, timing) : Math.max(0, startedAt + retryMs - Date.now())
        failures = failed ? failures + 1 : 0
    }
}

export default LiveEventStream