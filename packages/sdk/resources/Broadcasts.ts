import type {
    BroadcastAnalyticsOptions,
    BroadcastAnalyticsResource,
    BroadcastCreate,
    BroadcastDraftCreate,
    BroadcastListOptions,
    BroadcastPreviewInput,
    BroadcastPreviewResource,
    BroadcastRecipientContentResource,
    BroadcastRecipientListOptions,
    BroadcastRecipientResource,
    BroadcastResendInput,
    BroadcastResource,
    BroadcastSendDraftInput,
    BroadcastStatsOptions,
    BroadcastStatsResource,
    BroadcastTestInput,
    BroadcastTestResource,
    BroadcastUpdate,
    Page,
    RequestScope,
    SendScope,
    SentBroadcastResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const ListQuery = (options: BroadcastListOptions) => ({
    [QUERY_KEYS.AUDIENCE_ID]: options.audienceId
})

const RecipientQuery = (options: BroadcastRecipientListOptions) => ({
    [QUERY_KEYS.FILTER]: options.filter,
    [QUERY_KEYS.Q]: options.q
})

const RecipientsPath = (id: string): string => RequestPath(API_PATHS.BROADCAST_RECIPIENTS, { id })

const AnalyticsQuery = (options: BroadcastAnalyticsOptions) => ({
    [QUERY_KEYS.BROADCAST_IDS]: options.broadcastIds?.join(LIST_SEPARATOR),
    [QUERY_KEYS.DAYS]: options.days,
    [QUERY_KEYS.MINUTES]: options.minutes,
    [QUERY_KEYS.GRAIN]: options.grain,
    [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes,
    [QUERY_KEYS.SINCE]: ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: ToInstant(options.until)
})

const Broadcasts = (transport: Transport) => ({
    preview: (body: BroadcastPreviewInput, options: RequestScope = {}): Promise<BroadcastPreviewResource> =>
        transport.request<BroadcastPreviewResource>(API_PATHS.BROADCASTS_PREVIEW, {
            method: HTTP_METHODS.POST,
            body: {
                audienceIds: body.audienceIds,
                excludeAudienceIds: body.excludeAudienceIds,
                segmentId: body.segmentId
            },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    send: (body: BroadcastCreate, options: SendScope = {}): Promise<SentBroadcastResource> =>
        transport.request<SentBroadcastResource>(API_PATHS.BROADCASTS, {
            method: HTTP_METHODS.POST,
            body: { ...body, scheduledAt: ToInstant(body.scheduledAt) },
            idempotent: true,
            idempotencyKey: options.idempotencyKey,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    list: (options: BroadcastListOptions = {}): Promise<Page<BroadcastResource>> =>
        FetchPage<BroadcastResource>(transport, API_PATHS.BROADCASTS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: BroadcastListOptions = {}): Promise<Array<BroadcastResource>> =>
        CollectAll<BroadcastResource>(transport, API_PATHS.BROADCASTS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: BroadcastListOptions = {}): AsyncGenerator<BroadcastResource, void, undefined> =>
        IteratePages<BroadcastResource>(transport, API_PATHS.BROADCASTS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<BroadcastResource> =>
        transport.request<BroadcastResource>(RequestPath(API_PATHS.BROADCAST, { id }), { signal: options.signal, apiKey: options.apiKey }),

    listRecipients: (id: string, options: BroadcastRecipientListOptions = {}): Promise<Page<BroadcastRecipientResource>> =>
        FetchPage<BroadcastRecipientResource>(transport, RecipientsPath(id), CURSOR_STYLES.CURSOR, options, RecipientQuery(options)),

    listAllRecipients: (id: string, options: BroadcastRecipientListOptions = {}): Promise<Array<BroadcastRecipientResource>> =>
        CollectAll<BroadcastRecipientResource>(transport, RecipientsPath(id), CURSOR_STYLES.CURSOR, options, RecipientQuery(options)),

    iterateRecipients: (id: string, options: BroadcastRecipientListOptions = {}): AsyncGenerator<BroadcastRecipientResource, void, undefined> =>
        IteratePages<BroadcastRecipientResource>(transport, RecipientsPath(id), CURSOR_STYLES.CURSOR, options, RecipientQuery(options)),

    getRecipient: (id: string, emailId: string, options: RequestScope = {}): Promise<BroadcastRecipientContentResource> =>
        transport.request<BroadcastRecipientContentResource>(RequestPath(API_PATHS.BROADCAST_RECIPIENT, { id, emailId }), {
            signal: options.signal,
            apiKey: options.apiKey
        }),

    stats: (id: string, options: BroadcastStatsOptions = {}): Promise<BroadcastStatsResource> =>
        transport.request<BroadcastStatsResource>(RequestPath(API_PATHS.BROADCAST_STATS, { id }), {
            query: {
                [QUERY_KEYS.GRAIN]: options.grain,
                [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes,
                [QUERY_KEYS.DAYS]: options.days,
                [QUERY_KEYS.MINUTES]: options.minutes,
                [QUERY_KEYS.SINCE]: ToInstant(options.since),
                [QUERY_KEYS.UNTIL]: ToInstant(options.until)
            },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    analytics: (options: BroadcastAnalyticsOptions = {}): Promise<BroadcastAnalyticsResource> =>
        transport.request<BroadcastAnalyticsResource>(API_PATHS.BROADCASTS_ANALYTICS, {
            query: AnalyticsQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    cancel: (id: string, options: RequestScope = {}): Promise<BroadcastResource> =>
        transport.request<BroadcastResource>(RequestPath(API_PATHS.BROADCAST_CANCEL, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    createDraft: (body: BroadcastDraftCreate, options: RequestScope = {}): Promise<BroadcastResource> =>
        transport.request<BroadcastResource>(API_PATHS.BROADCAST_DRAFTS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: BroadcastUpdate, options: RequestScope = {}): Promise<BroadcastResource> =>
        transport.request<BroadcastResource>(RequestPath(API_PATHS.BROADCAST, { id }), {
            method: HTTP_METHODS.PATCH,
            body: { ...patch, scheduledAt: ToInstant(patch.scheduledAt) },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    sendDraft: (id: string, body: BroadcastSendDraftInput = {}, options: RequestScope = {}): Promise<BroadcastResource> =>
        transport.request<BroadcastResource>(RequestPath(API_PATHS.BROADCAST_SEND, { id }), {
            method: HTTP_METHODS.POST,
            body: { ...body, scheduledAt: ToInstant(body.scheduledAt) },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    duplicate: (id: string, options: RequestScope = {}): Promise<BroadcastResource> =>
        transport.request<BroadcastResource>(RequestPath(API_PATHS.BROADCAST_DUPLICATE, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    resend: (id: string, body: BroadcastResendInput = {}, options: RequestScope = {}): Promise<BroadcastResource> =>
        transport.request<BroadcastResource>(RequestPath(API_PATHS.BROADCAST_RESEND, { id }), {
            method: HTTP_METHODS.POST,
            body: { ...body, scheduledAt: ToInstant(body.scheduledAt) },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    sendTest: (body: BroadcastTestInput, options: RequestScope = {}): Promise<BroadcastTestResource> =>
        transport.request<BroadcastTestResource>(API_PATHS.BROADCASTS_TEST, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Broadcasts