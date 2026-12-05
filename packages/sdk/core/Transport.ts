import type { AccessTokenProvider, FetchLike, RawBody, RequestOptions, StreamRequestOptions, TransportAttempt, TransportOptions, TransportStream } from '@/ts'

import { AssertApiKey, AssertCredential, IsAccessToken, IsPresent } from '@/core/ApiKey'
import { NextmailApiError, NextmailNetworkError } from '@/core/Errors'
import IsBrowser from '@/core/IsBrowser'
import UpdateNotice from '@/core/UpdateNotice'

import Backoff from '@/core/transport/Backoff'
import BuildUrl from '@/core/transport/BuildUrl'
import CleartextCredentialMessage from '@/core/transport/CleartextCredentialMessage'
import Deadline from '@/core/transport/Deadline'
import FetchBody from '@/core/transport/FetchBody'
import IdempotencyKey from '@/core/transport/IdempotencyKey'
import IsSecureOrigin from '@/core/transport/IsSecureOrigin'
import IsUnspecifiedHost from '@/core/transport/IsUnspecifiedHost'
import RetryAfter from '@/core/transport/RetryAfter'
import Sleep from '@/core/transport/Sleep'
import ToErrorProps from '@/core/transport/ToErrorProps'
import UnspecifiedHostMessage from '@/core/transport/UnspecifiedHostMessage'

import {
    CLIENT_MESSAGES,
    CONTENT_TYPES,
    DEFAULTS,
    ERROR_CODES,
    ERROR_TYPES,
    HEADER_KEYS,
    HTTP_METHODS,
    RETRY,
    RETRYABLE_METHODS,
    RETRYABLE_STATUSES,
    TRAILING_SLASHES
} from '@/data/runtime'

const Describe = (error: unknown): string => error instanceof Error ? error.message : String(error)

const NetworkFailure = (error: unknown, fallback: string, signal: AbortSignal | undefined, timedOut: boolean, timeoutMs: number): NextmailNetworkError => {
    if (signal?.aborted) return new NextmailNetworkError('Request aborted by the caller.', error)
    if (timedOut) return new NextmailNetworkError(`Request timed out after ${timeoutMs}ms.`, error, true)

    return new NextmailNetworkError(`${fallback}: ${Describe(error)}`, error)
}

const ParseJson = (text: string): unknown => {
    if (!text) return undefined

    try {
        return JSON.parse(text)
    }

    catch {
        return undefined
    }
}

const ParseBaseUrl = (value: string): URL | undefined => {
    try {
        const parsed = new URL(value)

        return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed : undefined
    }

    catch {
        return undefined
    }
}

const ValidBaseUrl = (value: string): string => {
    const trimmed = value.trim().replace(TRAILING_SLASHES, '')
    const parsed = ParseBaseUrl(trimmed)

    if (!parsed) throw new Error(`${JSON.stringify(value)} ${CLIENT_MESSAGES.BASE_URL_SHAPE}`)
    if (IsUnspecifiedHost(parsed.hostname)) throw new Error(UnspecifiedHostMessage(value, parsed))

    return trimmed
}

export class Transport {
    readonly #apiKey: string | undefined
    readonly #accessToken: string | AccessTokenProvider | undefined
    readonly baseUrl: string
    readonly #secureOrigin: boolean
    private readonly fetchImpl: FetchLike
    private readonly maxRetries: number
    readonly timeoutMs: number
    private readonly userAgent: string
    private readonly headers: Record<string, string>

    constructor(options: TransportOptions) {
        AssertCredential(options.apiKey, options.accessToken, false)

        const fetchImpl = options.fetch ?? globalThis.fetch?.bind(globalThis)

        if (!fetchImpl) throw new Error(CLIENT_MESSAGES.NO_FETCH)

        this.#apiKey = IsPresent(options.apiKey) ? options.apiKey : undefined
        this.#accessToken = IsPresent(options.accessToken) ? options.accessToken : undefined
        this.baseUrl = ValidBaseUrl(options.baseUrl ?? DEFAULTS.BASE_URL)
        this.#secureOrigin = IsSecureOrigin(this.baseUrl)
        this.fetchImpl = fetchImpl
        this.maxRetries = Math.max(0, options.maxRetries ?? DEFAULTS.MAX_RETRIES)
        this.timeoutMs = options.timeoutMs ?? DEFAULTS.TIMEOUT_MS
        this.userAgent = options.userAgent ?? DEFAULTS.USER_AGENT
        this.headers = { ...options.headers }

        if (options.disableUpdateNotice !== true) UpdateNotice(this.fetchImpl)
    }

    async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
        const method = (options.method ?? HTTP_METHODS.GET).toUpperCase()
        const url = BuildUrl(this.baseUrl, path, options.query)
        const headers = await this.headersFor(options)
        const body = options.raw !== undefined
            ? options.raw
            : options.body === undefined ? undefined : JSON.stringify(options.body)
        const repeatable = options.repeatable ?? RETRYABLE_METHODS.has(method)

        let attempt = 0

        for (;;) {
            const outcome = await this.attempt(url, method, headers, body, options.signal, options.binary === true, options.timeoutMs ?? this.timeoutMs)

            if (outcome instanceof NextmailNetworkError) {
                if (options.signal?.aborted || !repeatable || attempt >= this.maxRetries) throw outcome

                await Sleep(Backoff(attempt), options.signal)
                attempt += 1
                continue
            }

            const { response, text, bytes } = outcome

            if (response.ok && bytes !== undefined) return bytes as T

            if (response.ok) return this.parse<T>(response, text, options.accept)

            const retryAfter = RetryAfter(response.headers.get(HEADER_KEYS.RETRY_AFTER))
            const honoured = retryAfter === undefined
                ? response.status !== RETRY.RATE_LIMIT_STATUS
                : retryAfter * 1000 <= RETRY.MAX_HONOURED_RETRY_AFTER_MS

            if (repeatable && honoured && attempt < this.maxRetries && RETRYABLE_STATUSES.has(response.status)) {
                await Sleep(retryAfter === undefined ? Backoff(attempt) : retryAfter * 1000, options.signal)
                attempt += 1
                continue
            }

            throw new NextmailApiError(ToErrorProps(response, ParseJson(text), text, retryAfter))
        }
    }

    async stream(path: string, options: StreamRequestOptions = {}): Promise<TransportStream> {
        const url = BuildUrl(this.baseUrl, path, options.query)
        const headers = await this.headersFor({ accept: options.accept, apiKey: options.apiKey }, options.headers)
        const timeoutMs = options.timeoutMs ?? this.timeoutMs
        const deadline = Deadline(timeoutMs, options.signal)

        let response: Response

        try {
            response = await this.fetchImpl(url, { method: HTTP_METHODS.GET, headers, signal: deadline.signal })
        }

        catch (error) {
            deadline.release()

            throw NetworkFailure(error, `Could not reach ${this.baseUrl}`, options.signal, deadline.timedOut(), timeoutMs)
        }

        if (response.ok) {
            deadline.disarm()

            return { response, close: deadline.abort }
        }

        let text = ''

        try {
            text = await response.text()
        }

        catch {}

        deadline.release()

        throw new NextmailApiError(ToErrorProps(response, ParseJson(text), text, RetryAfter(response.headers.get(HEADER_KEYS.RETRY_AFTER))))
    }

    private async resolveAccessToken(): Promise<string | undefined> {
        const source = this.#accessToken

        if (typeof source !== 'function') return source

        const token = await source()

        if (!IsAccessToken(token)) throw new Error(`${CLIENT_MESSAGES.ACCESS_TOKEN_PROVIDED} ${CLIENT_MESSAGES.ACCESS_TOKEN_SHAPE}`)

        return token
    }

    private async headersFor(options: RequestOptions, extra?: Record<string, string>): Promise<Record<string, string>> {
        const headers: Record<string, string> = {
            ...this.headers,
            ...extra,
            [HEADER_KEYS.ACCEPT]: options.accept ?? CONTENT_TYPES.JSON
        }

        if (!IsBrowser()) headers[HEADER_KEYS.USER_AGENT] = this.userAgent

        if (options.raw !== undefined) headers[HEADER_KEYS.CONTENT_TYPE] = options.contentType ?? CONTENT_TYPES.OCTET_STREAM
        else if (options.body !== undefined) headers[HEADER_KEYS.CONTENT_TYPE] = CONTENT_TYPES.JSON

        if (options.anonymous !== true) {
            if (options.apiKey !== undefined) AssertApiKey(options.apiKey, '{ apiKey } on this call')

            const direct = options.apiKey ?? this.#apiKey

            if ((direct ?? this.#accessToken) && !this.#secureOrigin) throw new Error(CleartextCredentialMessage(this.baseUrl))

            const credential = direct ?? await this.resolveAccessToken()

            if (credential) headers[HEADER_KEYS.AUTHORIZATION] = `Bearer ${credential}`
        }

        if (options.idempotent === true) headers[HEADER_KEYS.IDEMPOTENCY_KEY] = options.idempotencyKey ?? IdempotencyKey()

        return headers
    }

    private async attempt(url: string, method: string, headers: Record<string, string>, body: string | RawBody | undefined, signal: AbortSignal | undefined, binary: boolean, timeoutMs: number): Promise<TransportAttempt> {
        const deadline = Deadline(timeoutMs, signal)

        const Failure = (error: unknown, fallback: string): NextmailNetworkError => NetworkFailure(error, fallback, signal, deadline.timedOut(), timeoutMs)

        try {
            let response: Response

            try {
                response = await this.fetchImpl(url, { method, headers, body: FetchBody(body), signal: deadline.signal })
            }

            catch (error) {
                return Failure(error, `Could not reach ${this.baseUrl}`)
            }

            try {
                if (binary && response.ok) return { response, text: '', bytes: new Uint8Array(await response.arrayBuffer()) }

                return { response, text: await response.text() }
            }

            catch (error) {
                if (response.ok || signal?.aborted || deadline.timedOut()) return Failure(error, 'The response body could not be read')

                return { response, text: '' }
            }
        }

        finally {
            deadline.release()
        }
    }

    private parse<T>(response: Response, text: string, accept?: string): T {
        if (accept && accept !== CONTENT_TYPES.JSON) return text as T

        if (!text) return undefined as T

        const parsed = ParseJson(text)

        if (parsed !== undefined) return parsed as T

        throw new NextmailApiError({
            message: `The API answered ${response.status} with a body that is not JSON.`,
            status: response.status,
            type: ERROR_TYPES.API_ERROR,
            code: ERROR_CODES.UNRECOGNISED_RESPONSE,
            requestId: response.headers.get(HEADER_KEYS.REQUEST_ID) ?? undefined
        })
    }
}