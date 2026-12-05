import type {
    ApiKeyActivityListOptions,
    ApiKeyActivityResource,
    ApiKeyRequestListOptions,
    ApiKeyRequestResource,
    KeyResource,
    KeySelfStatsOptions,
    KeySelfStatsResource,
    Page,
    PingResource,
    RequestScope,
    RotatedKeyResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { RequestQuery, WindowQuery } from '@/resources/keys/LogQuery'

const Me = (transport: Transport) => ({
    get: (options: RequestScope = {}): Promise<KeyResource> =>
        transport.request<KeyResource>(API_PATHS.KEY_SELF, { signal: options.signal, apiKey: options.apiKey }),

    ping: (options: RequestScope = {}): Promise<PingResource> =>
        transport.request<PingResource>(API_PATHS.PING, { signal: options.signal, apiKey: options.apiKey }),

    rotate: (options: RequestScope = {}): Promise<RotatedKeyResource> =>
        transport.request<RotatedKeyResource>(API_PATHS.KEY_SELF_ROTATE, {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listRequests: (options: ApiKeyRequestListOptions = {}): Promise<Page<ApiKeyRequestResource>> =>
        FetchPage<ApiKeyRequestResource>(transport, API_PATHS.KEY_SELF_REQUESTS, CURSOR_STYLES.CURSOR, options, RequestQuery(options)),

    listAllRequests: (options: ApiKeyRequestListOptions = {}): Promise<Array<ApiKeyRequestResource>> =>
        CollectAll<ApiKeyRequestResource>(transport, API_PATHS.KEY_SELF_REQUESTS, CURSOR_STYLES.CURSOR, options, RequestQuery(options)),

    iterateRequests: (options: ApiKeyRequestListOptions = {}): AsyncGenerator<ApiKeyRequestResource, void, undefined> =>
        IteratePages<ApiKeyRequestResource>(transport, API_PATHS.KEY_SELF_REQUESTS, CURSOR_STYLES.CURSOR, options, RequestQuery(options)),

    listActivity: (options: ApiKeyActivityListOptions = {}): Promise<Page<ApiKeyActivityResource>> =>
        FetchPage<ApiKeyActivityResource>(transport, API_PATHS.KEY_SELF_ACTIVITY, CURSOR_STYLES.CURSOR, options, WindowQuery(options)),

    listAllActivity: (options: ApiKeyActivityListOptions = {}): Promise<Array<ApiKeyActivityResource>> =>
        CollectAll<ApiKeyActivityResource>(transport, API_PATHS.KEY_SELF_ACTIVITY, CURSOR_STYLES.CURSOR, options, WindowQuery(options)),

    iterateActivity: (options: ApiKeyActivityListOptions = {}): AsyncGenerator<ApiKeyActivityResource, void, undefined> =>
        IteratePages<ApiKeyActivityResource>(transport, API_PATHS.KEY_SELF_ACTIVITY, CURSOR_STYLES.CURSOR, options, WindowQuery(options)),

    stats: (options: KeySelfStatsOptions = {}): Promise<KeySelfStatsResource> =>
        transport.request<KeySelfStatsResource>(API_PATHS.KEY_SELF_STATS, {
            query: {
                ...WindowQuery(options),
                [QUERY_KEYS.GRAIN]: options.grain,
                [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes
            },
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Me