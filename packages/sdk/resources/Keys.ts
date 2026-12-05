import type {
    ApiKeyActivityListOptions,
    ApiKeyActivityResource,
    ApiKeyCreate,
    ApiKeyListOptions,
    ApiKeyPatch,
    ApiKeyRequestListOptions,
    ApiKeyRequestResource,
    ApiKeyResource,
    ApiKeyRevoke,
    ApiKeyStatsOptions,
    ApiKeyStatsResource,
    ApiKeyWorkspaceActivityListOptions,
    ApiKeyWorkspaceRequestListOptions,
    ApiKeyWorkspaceScope,
    CreatedApiKeyResource,
    DeletedApiKeyResource,
    IdempotencyScope,
    Page,
    RotatedApiKeyResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'
import SearchQuery from '@/core/SearchQuery'

import { CURSOR_STYLES, HTTP_METHODS, LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

import { RequestQuery, WindowQuery } from '@/resources/keys/LogQuery'

const WorkspaceRequestQuery = (options: ApiKeyWorkspaceRequestListOptions) => ({
    ...RequestQuery(options),
    [QUERY_KEYS.KEY_IDS]: options.keyIds?.join(LIST_SEPARATOR)
})

const WorkspaceActivityQuery = (options: ApiKeyWorkspaceActivityListOptions) => ({
    ...WindowQuery(options),
    [QUERY_KEYS.KEY_IDS]: options.keyIds?.join(LIST_SEPARATOR)
})

const KeysQuery = (options: ApiKeyListOptions) => ({
    ...SearchQuery(options),
    [QUERY_KEYS.WORKSPACE_ID]: options.workspaceId
})

const WorkspaceQuery = (options: ApiKeyWorkspaceScope) => ({
    [QUERY_KEYS.WORKSPACE_ID]: options.workspaceId
})

const Keys = (transport: Transport) => ({
    list: (options: ApiKeyListOptions = {}): Promise<Page<ApiKeyResource>> =>
        FetchPage<ApiKeyResource>(transport, API_PATHS.KEYS, CURSOR_STYLES.CURSOR, options, KeysQuery(options)),

    listAll: (options: ApiKeyListOptions = {}): Promise<Array<ApiKeyResource>> =>
        CollectAll<ApiKeyResource>(transport, API_PATHS.KEYS, CURSOR_STYLES.CURSOR, options, KeysQuery(options)),

    iterate: (options: ApiKeyListOptions = {}): AsyncGenerator<ApiKeyResource, void, undefined> =>
        IteratePages<ApiKeyResource>(transport, API_PATHS.KEYS, CURSOR_STYLES.CURSOR, options, KeysQuery(options)),

    get: (id: string, options: ApiKeyWorkspaceScope = {}): Promise<ApiKeyResource> =>
        transport.request<ApiKeyResource>(RequestPath(API_PATHS.KEY, { id }), {
            query: WorkspaceQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    create: (body: ApiKeyCreate, options: IdempotencyScope = {}): Promise<CreatedApiKeyResource> =>
        transport.request<CreatedApiKeyResource>(API_PATHS.KEYS, {
            method: HTTP_METHODS.POST,
            body,
            idempotent: options.idempotencyKey !== undefined,
            idempotencyKey: options.idempotencyKey,
            repeatable: options.idempotencyKey !== undefined,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: ApiKeyPatch, options: ApiKeyWorkspaceScope = {}): Promise<ApiKeyResource> =>
        transport.request<ApiKeyResource>(RequestPath(API_PATHS.KEY, { id }), {
            method: HTTP_METHODS.PATCH,
            query: WorkspaceQuery(options),
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: ApiKeyWorkspaceScope = {}): Promise<DeletedApiKeyResource> =>
        transport.request<DeletedApiKeyResource>(RequestPath(API_PATHS.KEY, { id }), {
            method: HTTP_METHODS.DELETE,
            query: WorkspaceQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    rotate: (id: string, options: ApiKeyWorkspaceScope = {}): Promise<RotatedApiKeyResource> =>
        transport.request<RotatedApiKeyResource>(RequestPath(API_PATHS.KEY_ROTATE, { id }), {
            method: HTTP_METHODS.POST,
            query: WorkspaceQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    revoke: (id: string, body: ApiKeyRevoke = {}, options: ApiKeyWorkspaceScope = {}): Promise<ApiKeyResource> =>
        transport.request<ApiKeyResource>(RequestPath(API_PATHS.KEY_REVOKE, { id }), {
            method: HTTP_METHODS.POST,
            query: WorkspaceQuery(options),
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listRequests: (id: string, options: ApiKeyRequestListOptions = {}): Promise<Page<ApiKeyRequestResource>> =>
        FetchPage<ApiKeyRequestResource>(transport, RequestPath(API_PATHS.KEY_REQUESTS, { id }), CURSOR_STYLES.CURSOR, options, RequestQuery(options)),

    listAllRequests: (id: string, options: ApiKeyRequestListOptions = {}): Promise<Array<ApiKeyRequestResource>> =>
        CollectAll<ApiKeyRequestResource>(transport, RequestPath(API_PATHS.KEY_REQUESTS, { id }), CURSOR_STYLES.CURSOR, options, RequestQuery(options)),

    iterateRequests: (id: string, options: ApiKeyRequestListOptions = {}): AsyncGenerator<ApiKeyRequestResource, void, undefined> =>
        IteratePages<ApiKeyRequestResource>(transport, RequestPath(API_PATHS.KEY_REQUESTS, { id }), CURSOR_STYLES.CURSOR, options, RequestQuery(options)),

    listActivity: (id: string, options: ApiKeyActivityListOptions = {}): Promise<Page<ApiKeyActivityResource>> =>
        FetchPage<ApiKeyActivityResource>(transport, RequestPath(API_PATHS.KEY_ACTIVITY, { id }), CURSOR_STYLES.CURSOR, options, WindowQuery(options)),

    listAllActivity: (id: string, options: ApiKeyActivityListOptions = {}): Promise<Array<ApiKeyActivityResource>> =>
        CollectAll<ApiKeyActivityResource>(transport, RequestPath(API_PATHS.KEY_ACTIVITY, { id }), CURSOR_STYLES.CURSOR, options, WindowQuery(options)),

    iterateActivity: (id: string, options: ApiKeyActivityListOptions = {}): AsyncGenerator<ApiKeyActivityResource, void, undefined> =>
        IteratePages<ApiKeyActivityResource>(transport, RequestPath(API_PATHS.KEY_ACTIVITY, { id }), CURSOR_STYLES.CURSOR, options, WindowQuery(options)),

    listWorkspaceRequests: (options: ApiKeyWorkspaceRequestListOptions = {}): Promise<Page<ApiKeyRequestResource>> =>
        FetchPage<ApiKeyRequestResource>(transport, API_PATHS.KEYS_REQUESTS, CURSOR_STYLES.CURSOR, options, WorkspaceRequestQuery(options)),

    listAllWorkspaceRequests: (options: ApiKeyWorkspaceRequestListOptions = {}): Promise<Array<ApiKeyRequestResource>> =>
        CollectAll<ApiKeyRequestResource>(transport, API_PATHS.KEYS_REQUESTS, CURSOR_STYLES.CURSOR, options, WorkspaceRequestQuery(options)),

    iterateWorkspaceRequests: (options: ApiKeyWorkspaceRequestListOptions = {}): AsyncGenerator<ApiKeyRequestResource, void, undefined> =>
        IteratePages<ApiKeyRequestResource>(transport, API_PATHS.KEYS_REQUESTS, CURSOR_STYLES.CURSOR, options, WorkspaceRequestQuery(options)),

    listWorkspaceActivity: (options: ApiKeyWorkspaceActivityListOptions = {}): Promise<Page<ApiKeyActivityResource>> =>
        FetchPage<ApiKeyActivityResource>(transport, API_PATHS.KEYS_ACTIVITY, CURSOR_STYLES.CURSOR, options, WorkspaceActivityQuery(options)),

    listAllWorkspaceActivity: (options: ApiKeyWorkspaceActivityListOptions = {}): Promise<Array<ApiKeyActivityResource>> =>
        CollectAll<ApiKeyActivityResource>(transport, API_PATHS.KEYS_ACTIVITY, CURSOR_STYLES.CURSOR, options, WorkspaceActivityQuery(options)),

    iterateWorkspaceActivity: (options: ApiKeyWorkspaceActivityListOptions = {}): AsyncGenerator<ApiKeyActivityResource, void, undefined> =>
        IteratePages<ApiKeyActivityResource>(transport, API_PATHS.KEYS_ACTIVITY, CURSOR_STYLES.CURSOR, options, WorkspaceActivityQuery(options)),

    stats: (options: ApiKeyStatsOptions = {}): Promise<ApiKeyStatsResource> =>
        transport.request<ApiKeyStatsResource>(API_PATHS.KEYS_STATS, {
            query: {
                ...WindowQuery(options),
                [QUERY_KEYS.KEY_IDS]: options.keyIds?.join(LIST_SEPARATOR),
                [QUERY_KEYS.GRAIN]: options.grain,
                [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes
            },
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Keys