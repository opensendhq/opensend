import type {
    DeletedKnowledgeConnectorResource,
    DeletedKnowledgeItemResource,
    KnowledgeConnectorCreate,
    KnowledgeConnectorPatch,
    KnowledgeConnectorResource,
    KnowledgeDraftInput,
    KnowledgeDraftResource,
    KnowledgeFileUploadOptions,
    KnowledgeFlagListOptions,
    KnowledgeFlagResource,
    KnowledgeItemDetailResource,
    KnowledgeItemResource,
    KnowledgeLevelResource,
    KnowledgeLinkCreate,
    KnowledgeListOptions,
    KnowledgeNoteCreate,
    KnowledgePatch,
    KnowledgeSearch,
    KnowledgeSearchResource,
    KnowledgeStatsOptions,
    KnowledgeStatsResource,
    KnowledgeSuggestionAccept,
    KnowledgeSuggestionAcceptedResource,
    KnowledgeSuggestionListOptions,
    KnowledgeSuggestionResource,
    KnowledgeUsageResource,
    Page,
    RawBody,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchList, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { UploadName, UploadTimeout, UploadType } from '@/resources/uploads/RawUpload'

const ListQuery = (options: KnowledgeListOptions) => ({
    [QUERY_KEYS.SCOPE]: options.scope,
    [QUERY_KEYS.LEVEL]: options.level,
    [QUERY_KEYS.KIND]: options.kind,
    [QUERY_KEYS.STATUS]: options.status,
    [QUERY_KEYS.PINNED]: options.pinned,
    [QUERY_KEYS.Q]: options.q
})

const SuggestionQuery = (options: KnowledgeSuggestionListOptions) => ({
    [QUERY_KEYS.KIND]: options.kind,
    [QUERY_KEYS.STATUS]: options.status
})

const Knowledge = (transport: Transport) => ({
    list: (options: KnowledgeListOptions = {}): Promise<Page<KnowledgeItemResource>> =>
        FetchPage<KnowledgeItemResource>(transport, API_PATHS.KNOWLEDGE, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: KnowledgeListOptions = {}): Promise<Array<KnowledgeItemResource>> =>
        CollectAll<KnowledgeItemResource>(transport, API_PATHS.KNOWLEDGE, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: KnowledgeListOptions = {}): AsyncGenerator<KnowledgeItemResource, void, undefined> =>
        IteratePages<KnowledgeItemResource>(transport, API_PATHS.KNOWLEDGE, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    levels: (options: RequestScope = {}): Promise<Array<KnowledgeLevelResource>> =>
        FetchList<KnowledgeLevelResource>(transport, API_PATHS.KNOWLEDGE_LEVELS, options),

    usage: (options: RequestScope = {}): Promise<KnowledgeUsageResource> =>
        transport.request<KnowledgeUsageResource>(API_PATHS.KNOWLEDGE_USAGE, { signal: options.signal, apiKey: options.apiKey }),

    search: (body: KnowledgeSearch, options: RequestScope = {}): Promise<KnowledgeSearchResource> =>
        transport.request<KnowledgeSearchResource>(API_PATHS.KNOWLEDGE_SEARCH, {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    createNote: (body: KnowledgeNoteCreate, options: RequestScope = {}): Promise<KnowledgeItemResource> =>
        transport.request<KnowledgeItemResource>(API_PATHS.KNOWLEDGE_NOTES, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    addLink: (body: KnowledgeLinkCreate, options: RequestScope = {}): Promise<KnowledgeItemResource> =>
        transport.request<KnowledgeItemResource>(API_PATHS.KNOWLEDGE_LINKS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    uploadFile: (data: RawBody, options: KnowledgeFileUploadOptions): Promise<KnowledgeItemResource> =>
        transport.request<KnowledgeItemResource>(API_PATHS.KNOWLEDGE_FILES, {
            method: HTTP_METHODS.POST,
            query: {
                [QUERY_KEYS.FILENAME]: UploadName(options),
                [QUERY_KEYS.SCOPE]: options.scope,
                [QUERY_KEYS.TITLE]: options.title
            },
            raw: data,
            contentType: UploadType(data, options),
            timeoutMs: UploadTimeout(transport, options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    get: (id: string, options: RequestScope = {}): Promise<KnowledgeItemDetailResource> =>
        transport.request<KnowledgeItemDetailResource>(RequestPath(API_PATHS.KNOWLEDGE_ITEM, { id }), { signal: options.signal, apiKey: options.apiKey }),

    update: (id: string, patch: KnowledgePatch, options: RequestScope = {}): Promise<KnowledgeItemResource> =>
        transport.request<KnowledgeItemResource>(RequestPath(API_PATHS.KNOWLEDGE_ITEM, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedKnowledgeItemResource> =>
        transport.request<DeletedKnowledgeItemResource>(RequestPath(API_PATHS.KNOWLEDGE_ITEM, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    refresh: (id: string, options: RequestScope = {}): Promise<KnowledgeItemResource> =>
        transport.request<KnowledgeItemResource>(RequestPath(API_PATHS.KNOWLEDGE_ITEM_REFRESH, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    stats: (options: KnowledgeStatsOptions = {}): Promise<KnowledgeStatsResource> =>
        transport.request<KnowledgeStatsResource>(API_PATHS.KNOWLEDGE_STATS, {
            query: { [QUERY_KEYS.DAYS]: options.days },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listSuggestions: (options: KnowledgeSuggestionListOptions = {}): Promise<Page<KnowledgeSuggestionResource>> =>
        FetchPage<KnowledgeSuggestionResource>(transport, API_PATHS.KNOWLEDGE_SUGGESTIONS, CURSOR_STYLES.CURSOR, options, SuggestionQuery(options)),

    listAllSuggestions: (options: KnowledgeSuggestionListOptions = {}): Promise<Array<KnowledgeSuggestionResource>> =>
        CollectAll<KnowledgeSuggestionResource>(transport, API_PATHS.KNOWLEDGE_SUGGESTIONS, CURSOR_STYLES.CURSOR, options, SuggestionQuery(options)),

    iterateSuggestions: (options: KnowledgeSuggestionListOptions = {}): AsyncGenerator<KnowledgeSuggestionResource, void, undefined> =>
        IteratePages<KnowledgeSuggestionResource>(transport, API_PATHS.KNOWLEDGE_SUGGESTIONS, CURSOR_STYLES.CURSOR, options, SuggestionQuery(options)),

    acceptSuggestion: (id: string, body: KnowledgeSuggestionAccept = {}, options: RequestScope = {}): Promise<KnowledgeSuggestionAcceptedResource> =>
        transport.request<KnowledgeSuggestionAcceptedResource>(RequestPath(API_PATHS.KNOWLEDGE_SUGGESTION_ACCEPT, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    dismissSuggestion: (id: string, options: RequestScope = {}): Promise<KnowledgeSuggestionResource> =>
        transport.request<KnowledgeSuggestionResource>(RequestPath(API_PATHS.KNOWLEDGE_SUGGESTION_DISMISS, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listFlags: (options: KnowledgeFlagListOptions = {}): Promise<Array<KnowledgeFlagResource>> =>
        FetchList<KnowledgeFlagResource>(transport, API_PATHS.KNOWLEDGE_FLAGS, options, {
            [QUERY_KEYS.ITEM_ID]: options.itemId,
            [QUERY_KEYS.LIMIT]: options.limit
        }),

    dismissFlag: (id: string, options: RequestScope = {}): Promise<KnowledgeFlagResource> =>
        transport.request<KnowledgeFlagResource>(RequestPath(API_PATHS.KNOWLEDGE_FLAG_DISMISS, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listConnectors: (options: RequestScope = {}): Promise<Array<KnowledgeConnectorResource>> =>
        FetchList<KnowledgeConnectorResource>(transport, API_PATHS.KNOWLEDGE_CONNECTORS, options),

    addConnector: (body: KnowledgeConnectorCreate, options: RequestScope = {}): Promise<KnowledgeConnectorResource> =>
        transport.request<KnowledgeConnectorResource>(API_PATHS.KNOWLEDGE_CONNECTORS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getConnector: (id: string, options: RequestScope = {}): Promise<KnowledgeConnectorResource> =>
        transport.request<KnowledgeConnectorResource>(RequestPath(API_PATHS.KNOWLEDGE_CONNECTOR, { id }), { signal: options.signal, apiKey: options.apiKey }),

    updateConnector: (id: string, patch: KnowledgeConnectorPatch, options: RequestScope = {}): Promise<KnowledgeConnectorResource> =>
        transport.request<KnowledgeConnectorResource>(RequestPath(API_PATHS.KNOWLEDGE_CONNECTOR, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteConnector: (id: string, options: RequestScope = {}): Promise<DeletedKnowledgeConnectorResource> =>
        transport.request<DeletedKnowledgeConnectorResource>(RequestPath(API_PATHS.KNOWLEDGE_CONNECTOR, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    syncConnector: (id: string, options: RequestScope = {}): Promise<KnowledgeConnectorResource> =>
        transport.request<KnowledgeConnectorResource>(RequestPath(API_PATHS.KNOWLEDGE_CONNECTOR_SYNC, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    draftFromThread: (body: KnowledgeDraftInput, options: RequestScope = {}): Promise<KnowledgeDraftResource> =>
        transport.request<KnowledgeDraftResource>(API_PATHS.KNOWLEDGE_DRAFTS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Knowledge