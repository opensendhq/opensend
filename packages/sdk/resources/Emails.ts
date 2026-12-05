import type {
    BatchResultResource,
    BatchSendEnvelope,
    EmailCheck,
    EmailCheckResource,
    EmailScan,
    EmailScanResource,
    EmailCompose,
    EmailCompositionResource,
    EmailEventByMessageIdListOptions,
    EmailEventListOptions,
    EmailEventResource,
    EmailListOptions,
    EmailResource,
    EmailRewrite,
    EmailRewriteResource,
    EmailSend,
    EmailSendRaw,
    EmailSubject,
    EmailTrackingOptions,
    EmailTranslate,
    EmailUpdate,
    Page,
    RequestScope,
    SendScope,
    SentEmailResource,
    SubjectSuggestionResource,
    TrackingResource,
    TranslationResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

import { EmailRawToWire, EmailToWire, EmailUpdateToWire, ToInstant } from '@/resources/emails/ToWire'

const ListQuery = (options: EmailListOptions) => ({
    [QUERY_KEYS.STATUS]: Array.isArray(options.status) ? options.status.join(LIST_SEPARATOR) : options.status,
    [QUERY_KEYS.FROM]: options.from,
    [QUERY_KEYS.BROADCAST_ID]: options.broadcastId,
    [QUERY_KEYS.SCHEDULED_FROM]: options.scheduledFrom === undefined ? undefined : ToInstant(options.scheduledFrom),
    [QUERY_KEYS.SCHEDULED_TO]: options.scheduledTo === undefined ? undefined : ToInstant(options.scheduledTo),
    [QUERY_KEYS.SINCE]: options.since === undefined ? undefined : ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: options.until === undefined ? undefined : ToInstant(options.until),
    [QUERY_KEYS.RECIPIENT]: options.recipient,
    [QUERY_KEYS.TAG]: options.tag
})

const SentFromQuery = (options: EmailEventListOptions | EmailEventByMessageIdListOptions | EmailTrackingOptions) => ({
    [QUERY_KEYS.ADDRESS]: options.address
})

const EventsQuery = (options: EmailEventListOptions) => ({
    ...SentFromQuery(options),
    [QUERY_KEYS.MESSAGE_ID]: options.messageId
})

const MessageIdEventsQuery = (messageId: string, options: EmailEventByMessageIdListOptions) => ({
    ...SentFromQuery(options),
    [QUERY_KEYS.MESSAGE_ID]: messageId
})

const Emails = (transport: Transport) => ({
    send: (body: EmailSend, options: SendScope = {}): Promise<SentEmailResource> =>
        transport.request<SentEmailResource>(API_PATHS.EMAILS, {
            method: HTTP_METHODS.POST,
            body: EmailToWire(body),
            idempotent: true,
            idempotencyKey: options.idempotencyKey,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    sendRaw: async (body: EmailSendRaw, options: SendScope = {}): Promise<SentEmailResource> =>
        transport.request<SentEmailResource>(API_PATHS.EMAILS_RAW, {
            method: HTTP_METHODS.POST,
            body: await EmailRawToWire(body),
            idempotent: true,
            idempotencyKey: options.idempotencyKey,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    sendBatch: async (emails: Array<EmailSend>, options: SendScope = {}): Promise<BatchResultResource> => {
        const result = await transport.request<BatchSendEnvelope>(API_PATHS.EMAILS_BATCH, {
            method: HTTP_METHODS.POST,
            body: { emails: emails.map(EmailToWire) },
            idempotent: true,
            idempotencyKey: options.idempotencyKey,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })

        return { items: result.data, sent: result.sent, failed: result.failed }
    },

    translate: (body: EmailTranslate, options: RequestScope = {}): Promise<TranslationResource> =>
        transport.request<TranslationResource>(API_PATHS.EMAILS_TRANSLATE, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    check: (body: EmailCheck, options: RequestScope = {}): Promise<EmailCheckResource> =>
        transport.request<EmailCheckResource>(API_PATHS.EMAILS_CHECK, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    scan: (body: EmailScan, options: RequestScope = {}): Promise<EmailScanResource> =>
        transport.request<EmailScanResource>(API_PATHS.EMAILS_SCAN, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    list: (options: EmailListOptions = {}): Promise<Page<EmailResource>> =>
        FetchPage<EmailResource>(transport, API_PATHS.EMAILS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: EmailListOptions = {}): Promise<Array<EmailResource>> =>
        CollectAll<EmailResource>(transport, API_PATHS.EMAILS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: EmailListOptions = {}): AsyncGenerator<EmailResource, void, undefined> =>
        IteratePages<EmailResource>(transport, API_PATHS.EMAILS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<EmailResource> =>
        transport.request<EmailResource>(RequestPath(API_PATHS.EMAIL, { id }), { signal: options.signal, apiKey: options.apiKey }),

    listEvents: (id: string, options: EmailEventListOptions = {}): Promise<Page<EmailEventResource>> =>
        FetchPage<EmailEventResource>(transport, RequestPath(API_PATHS.EMAIL_EVENTS, { id }), CURSOR_STYLES.CURSOR, options, EventsQuery(options)),

    listAllEvents: (id: string, options: EmailEventListOptions = {}): Promise<Array<EmailEventResource>> =>
        CollectAll<EmailEventResource>(transport, RequestPath(API_PATHS.EMAIL_EVENTS, { id }), CURSOR_STYLES.CURSOR, options, EventsQuery(options)),

    iterateEvents: (id: string, options: EmailEventListOptions = {}): AsyncGenerator<EmailEventResource, void, undefined> =>
        IteratePages<EmailEventResource>(transport, RequestPath(API_PATHS.EMAIL_EVENTS, { id }), CURSOR_STYLES.CURSOR, options, EventsQuery(options)),

    listEventsByMessageId: (messageId: string, options: EmailEventByMessageIdListOptions = {}): Promise<Page<EmailEventResource>> =>
        FetchPage<EmailEventResource>(transport, API_PATHS.EMAILS_EVENTS, CURSOR_STYLES.CURSOR, options, MessageIdEventsQuery(messageId, options)),

    listAllEventsByMessageId: (messageId: string, options: EmailEventByMessageIdListOptions = {}): Promise<Array<EmailEventResource>> =>
        CollectAll<EmailEventResource>(transport, API_PATHS.EMAILS_EVENTS, CURSOR_STYLES.CURSOR, options, MessageIdEventsQuery(messageId, options)),

    iterateEventsByMessageId: (messageId: string, options: EmailEventByMessageIdListOptions = {}): AsyncGenerator<EmailEventResource, void, undefined> =>
        IteratePages<EmailEventResource>(transport, API_PATHS.EMAILS_EVENTS, CURSOR_STYLES.CURSOR, options, MessageIdEventsQuery(messageId, options)),

    getTracking: (id: string, options: EmailTrackingOptions = {}): Promise<TrackingResource> =>
        transport.request<TrackingResource>(RequestPath(API_PATHS.EMAIL_TRACKING, { id }), {
            query: SentFromQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    cancel: (id: string, options: RequestScope = {}): Promise<EmailResource> =>
        transport.request<EmailResource>(RequestPath(API_PATHS.EMAIL_CANCEL, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    reschedule: (id: string, scheduledAt: Date | string, options: RequestScope = {}): Promise<EmailResource> =>
        transport.request<EmailResource>(RequestPath(API_PATHS.EMAIL, { id }), {
            method: HTTP_METHODS.PATCH,
            body: { scheduledAt: ToInstant(scheduledAt) },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: EmailUpdate, options: RequestScope = {}): Promise<EmailResource> =>
        transport.request<EmailResource>(RequestPath(API_PATHS.EMAIL, { id }), {
            method: HTTP_METHODS.PATCH,
            body: EmailUpdateToWire(patch),
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    compose: (body: EmailCompose, options: RequestScope = {}): Promise<EmailCompositionResource> =>
        transport.request<EmailCompositionResource>(API_PATHS.EMAILS_COMPOSE, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    rewrite: (body: EmailRewrite, options: RequestScope = {}): Promise<EmailRewriteResource> =>
        transport.request<EmailRewriteResource>(API_PATHS.EMAILS_REWRITE, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    suggestSubject: (body: EmailSubject, options: RequestScope = {}): Promise<SubjectSuggestionResource> =>
        transport.request<SubjectSuggestionResource>(API_PATHS.EMAILS_SUBJECT, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Emails