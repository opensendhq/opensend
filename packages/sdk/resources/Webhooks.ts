import type {
    CreatedWebhookResource,
    DeletedWebhookResource,
    LogWindow,
    Page,
    RequestScope,
    WebhookActivityListOptions,
    WebhookActivityResource,
    WebhookCatalogueResource,
    WebhookCreate,
    WebhookDeadLetterListOptions,
    WebhookDeadLetterReplay,
    WebhookDeadLetterReplayListResource,
    WebhookDeadLetterResource,
    WebhookDeliveryDetailResource,
    WebhookDeliveryListOptions,
    WebhookDeliveryResource,
    WebhookListOptions,
    WebhookPatch,
    WebhookReplayResource,
    WebhookResource,
    WebhookStatsOptions,
    WebhookStatsResource,
    WebhookTestResource,
    WebhookWorkspaceActivityListOptions,
    WebhookWorkspaceDeliveryListOptions
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'
import SearchQuery from '@/core/SearchQuery'

import { CURSOR_STYLES, HTTP_METHODS, LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const WindowQuery = (options: LogWindow) => ({
    [QUERY_KEYS.SINCE]: options.since === undefined ? undefined : ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: options.until === undefined ? undefined : ToInstant(options.until)
})

const DeliveryQuery = (options: WebhookDeliveryListOptions) => ({
    ...WindowQuery(options),
    [QUERY_KEYS.STATUS]: options.status
})

const DeadLetterQuery = (options: WebhookDeadLetterListOptions) => ({
    ...WindowQuery(options),
    [QUERY_KEYS.STATUS]: options.status
})

const WorkspaceDeliveryQuery = (options: WebhookWorkspaceDeliveryListOptions) => ({
    ...DeliveryQuery(options),
    [QUERY_KEYS.ENDPOINT_IDS]: options.endpointIds?.join(LIST_SEPARATOR)
})

const WorkspaceActivityQuery = (options: WebhookWorkspaceActivityListOptions) => ({
    ...WindowQuery(options),
    [QUERY_KEYS.ENDPOINT_IDS]: options.endpointIds?.join(LIST_SEPARATOR)
})

const Webhooks = (transport: Transport) => ({
    list: (options: WebhookListOptions = {}): Promise<Page<WebhookResource>> =>
        FetchPage<WebhookResource>(transport, API_PATHS.WEBHOOKS, CURSOR_STYLES.CURSOR, options, SearchQuery(options)),

    listAll: (options: WebhookListOptions = {}): Promise<Array<WebhookResource>> =>
        CollectAll<WebhookResource>(transport, API_PATHS.WEBHOOKS, CURSOR_STYLES.CURSOR, options, SearchQuery(options)),

    iterate: (options: WebhookListOptions = {}): AsyncGenerator<WebhookResource, void, undefined> =>
        IteratePages<WebhookResource>(transport, API_PATHS.WEBHOOKS, CURSOR_STYLES.CURSOR, options, SearchQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<WebhookResource> =>
        transport.request<WebhookResource>(RequestPath(API_PATHS.WEBHOOK, { id }), { signal: options.signal, apiKey: options.apiKey }),

    create: (body: WebhookCreate, options: RequestScope = {}): Promise<CreatedWebhookResource> =>
        transport.request<CreatedWebhookResource>(API_PATHS.WEBHOOKS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: WebhookPatch, options: RequestScope = {}): Promise<WebhookResource> =>
        transport.request<WebhookResource>(RequestPath(API_PATHS.WEBHOOK, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedWebhookResource> =>
        transport.request<DeletedWebhookResource>(RequestPath(API_PATHS.WEBHOOK, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    rotateSecret: (id: string, options: RequestScope = {}): Promise<CreatedWebhookResource> =>
        transport.request<CreatedWebhookResource>(RequestPath(API_PATHS.WEBHOOK_ROTATE_SECRET, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    test: (id: string, options: RequestScope = {}): Promise<WebhookTestResource> =>
        transport.request<WebhookTestResource>(RequestPath(API_PATHS.WEBHOOK_TEST, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listDeliveries: (id: string, options: WebhookDeliveryListOptions = {}): Promise<Page<WebhookDeliveryResource>> =>
        FetchPage<WebhookDeliveryResource>(transport, RequestPath(API_PATHS.WEBHOOK_DELIVERIES, { id }), CURSOR_STYLES.CURSOR, options, DeliveryQuery(options)),

    listAllDeliveries: (id: string, options: WebhookDeliveryListOptions = {}): Promise<Array<WebhookDeliveryResource>> =>
        CollectAll<WebhookDeliveryResource>(transport, RequestPath(API_PATHS.WEBHOOK_DELIVERIES, { id }), CURSOR_STYLES.CURSOR, options, DeliveryQuery(options)),

    iterateDeliveries: (id: string, options: WebhookDeliveryListOptions = {}): AsyncGenerator<WebhookDeliveryResource, void, undefined> =>
        IteratePages<WebhookDeliveryResource>(transport, RequestPath(API_PATHS.WEBHOOK_DELIVERIES, { id }), CURSOR_STYLES.CURSOR, options, DeliveryQuery(options)),

    listWorkspaceDeliveries: (options: WebhookWorkspaceDeliveryListOptions = {}): Promise<Page<WebhookDeliveryResource>> =>
        FetchPage<WebhookDeliveryResource>(transport, API_PATHS.WEBHOOKS_DELIVERIES, CURSOR_STYLES.CURSOR, options, WorkspaceDeliveryQuery(options)),

    listAllWorkspaceDeliveries: (options: WebhookWorkspaceDeliveryListOptions = {}): Promise<Array<WebhookDeliveryResource>> =>
        CollectAll<WebhookDeliveryResource>(transport, API_PATHS.WEBHOOKS_DELIVERIES, CURSOR_STYLES.CURSOR, options, WorkspaceDeliveryQuery(options)),

    iterateWorkspaceDeliveries: (options: WebhookWorkspaceDeliveryListOptions = {}): AsyncGenerator<WebhookDeliveryResource, void, undefined> =>
        IteratePages<WebhookDeliveryResource>(transport, API_PATHS.WEBHOOKS_DELIVERIES, CURSOR_STYLES.CURSOR, options, WorkspaceDeliveryQuery(options)),

    listActivity: (id: string, options: WebhookActivityListOptions = {}): Promise<Page<WebhookActivityResource>> =>
        FetchPage<WebhookActivityResource>(transport, RequestPath(API_PATHS.WEBHOOK_ACTIVITY, { id }), CURSOR_STYLES.CURSOR, options, WindowQuery(options)),

    listAllActivity: (id: string, options: WebhookActivityListOptions = {}): Promise<Array<WebhookActivityResource>> =>
        CollectAll<WebhookActivityResource>(transport, RequestPath(API_PATHS.WEBHOOK_ACTIVITY, { id }), CURSOR_STYLES.CURSOR, options, WindowQuery(options)),

    iterateActivity: (id: string, options: WebhookActivityListOptions = {}): AsyncGenerator<WebhookActivityResource, void, undefined> =>
        IteratePages<WebhookActivityResource>(transport, RequestPath(API_PATHS.WEBHOOK_ACTIVITY, { id }), CURSOR_STYLES.CURSOR, options, WindowQuery(options)),

    listWorkspaceActivity: (options: WebhookWorkspaceActivityListOptions = {}): Promise<Page<WebhookActivityResource>> =>
        FetchPage<WebhookActivityResource>(transport, API_PATHS.WEBHOOKS_ACTIVITY, CURSOR_STYLES.CURSOR, options, WorkspaceActivityQuery(options)),

    listAllWorkspaceActivity: (options: WebhookWorkspaceActivityListOptions = {}): Promise<Array<WebhookActivityResource>> =>
        CollectAll<WebhookActivityResource>(transport, API_PATHS.WEBHOOKS_ACTIVITY, CURSOR_STYLES.CURSOR, options, WorkspaceActivityQuery(options)),

    iterateWorkspaceActivity: (options: WebhookWorkspaceActivityListOptions = {}): AsyncGenerator<WebhookActivityResource, void, undefined> =>
        IteratePages<WebhookActivityResource>(transport, API_PATHS.WEBHOOKS_ACTIVITY, CURSOR_STYLES.CURSOR, options, WorkspaceActivityQuery(options)),

    getDelivery: (id: string, deliveryId: string, options: RequestScope = {}): Promise<WebhookDeliveryDetailResource> =>
        transport.request<WebhookDeliveryDetailResource>(RequestPath(API_PATHS.WEBHOOK_DELIVERY, { id, deliveryId }), {
            signal: options.signal,
            apiKey: options.apiKey
        }),

    replayDelivery: (id: string, deliveryId: string, options: RequestScope = {}): Promise<WebhookReplayResource> =>
        transport.request<WebhookReplayResource>(RequestPath(API_PATHS.WEBHOOK_DELIVERY_REPLAY, { id, deliveryId }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listDeadLetters: (id: string, options: WebhookDeadLetterListOptions = {}): Promise<Page<WebhookDeadLetterResource>> =>
        FetchPage<WebhookDeadLetterResource>(transport, RequestPath(API_PATHS.WEBHOOK_DEAD_LETTERS, { id }), CURSOR_STYLES.CURSOR, options, DeadLetterQuery(options)),

    listAllDeadLetters: (id: string, options: WebhookDeadLetterListOptions = {}): Promise<Array<WebhookDeadLetterResource>> =>
        CollectAll<WebhookDeadLetterResource>(transport, RequestPath(API_PATHS.WEBHOOK_DEAD_LETTERS, { id }), CURSOR_STYLES.CURSOR, options, DeadLetterQuery(options)),

    iterateDeadLetters: (id: string, options: WebhookDeadLetterListOptions = {}): AsyncGenerator<WebhookDeadLetterResource, void, undefined> =>
        IteratePages<WebhookDeadLetterResource>(transport, RequestPath(API_PATHS.WEBHOOK_DEAD_LETTERS, { id }), CURSOR_STYLES.CURSOR, options, DeadLetterQuery(options)),

    replayDeadLetters: (id: string, body: WebhookDeadLetterReplay = {}, options: RequestScope = {}): Promise<WebhookDeadLetterReplayListResource> =>
        transport.request<WebhookDeadLetterReplayListResource>(RequestPath(API_PATHS.WEBHOOK_DEAD_LETTERS_REPLAY, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    discardDeadLetter: (id: string, deadLetterId: string, options: RequestScope = {}): Promise<WebhookDeadLetterResource> =>
        transport.request<WebhookDeadLetterResource>(RequestPath(API_PATHS.WEBHOOK_DEAD_LETTER, { id, deadLetterId }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listEvents: (options: RequestScope = {}): Promise<WebhookCatalogueResource> =>
        transport.request<WebhookCatalogueResource>(API_PATHS.WEBHOOKS_EVENTS, {
            signal: options.signal,
            apiKey: options.apiKey
        }),

    stats: (options: WebhookStatsOptions = {}): Promise<WebhookStatsResource> =>
        transport.request<WebhookStatsResource>(API_PATHS.WEBHOOKS_STATS, {
            query: {
                ...WindowQuery(options),
                [QUERY_KEYS.ENDPOINT_IDS]: options.endpointIds?.join(LIST_SEPARATOR),
                [QUERY_KEYS.GRAIN]: options.grain,
                [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes
            },
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Webhooks