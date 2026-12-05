export interface HttpMethods {
    GET: string
    POST: string
    PUT: string
    PATCH: string
    DELETE: string
}

export const HTTP_METHODS: HttpMethods = {
    GET: 'GET',
    POST: 'POST',
    PUT: 'PUT',
    PATCH: 'PATCH',
    DELETE: 'DELETE'
}

export interface HeaderKeys {
    AUTHORIZATION: string
    ACCEPT: string
    CONTENT_TYPE: string
    USER_AGENT: string
    IDEMPOTENCY_KEY: string
    RETRY_AFTER: string
    REQUEST_ID: string
    LAST_EVENT_ID: string
}

export const HEADER_KEYS: HeaderKeys = {
    AUTHORIZATION: 'Authorization',
    ACCEPT: 'Accept',
    CONTENT_TYPE: 'Content-Type',
    USER_AGENT: 'User-Agent',
    IDEMPOTENCY_KEY: 'Idempotency-Key',
    RETRY_AFTER: 'retry-after',
    REQUEST_ID: 'x-request-id',
    LAST_EVENT_ID: 'Last-Event-ID'
}

export interface ContentTypes {
    JSON: string
    CALENDAR: string
    VCARD: string
    OCTET_STREAM: string
    EVENT_STREAM: string
}

export const CONTENT_TYPES: ContentTypes = {
    JSON: 'application/json',
    CALENDAR: 'text/calendar',
    VCARD: 'text/vcard',
    OCTET_STREAM: 'application/octet-stream',
    EVENT_STREAM: 'text/event-stream'
}

export interface RetryPolicy {
    STATUSES: number[]
    METHODS: string[]
    BASE_BACKOFF_MS: number
    MAX_BACKOFF_MS: number
    MAX_HONOURED_RETRY_AFTER_MS: number
    RATE_LIMIT_STATUS: number
}

export const RETRY: RetryPolicy = {
    STATUSES: [408, 429, 500, 502, 503, 504],
    METHODS: ['GET'],
    BASE_BACKOFF_MS: 500,
    MAX_BACKOFF_MS: 8_000,
    MAX_HONOURED_RETRY_AFTER_MS: 60_000,
    RATE_LIMIT_STATUS: 429
}

export const IDEMPOTENCY_KEY_PREFIX: string = 'nm-'