import type {
    Page,
    RemovedSuppressionResource,
    RemovedUnsubscribeResource,
    RequestScope,
    SuppressionAdd,
    SuppressionListOptions,
    SuppressionResource,
    UnsubscribeAdd,
    UnsubscribeListOptions,
    UnsubscribeResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const ListQuery = (options: SuppressionListOptions) => ({
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.REASON]: options.reason
})

const UnsubscribeQuery = (options: UnsubscribeListOptions) => ({
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.SOURCE]: options.source
})

const Suppressions = (transport: Transport) => ({
    list: (options: SuppressionListOptions = {}): Promise<Page<SuppressionResource>> =>
        FetchPage<SuppressionResource>(transport, API_PATHS.SUPPRESSIONS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: SuppressionListOptions = {}): Promise<Array<SuppressionResource>> =>
        CollectAll<SuppressionResource>(transport, API_PATHS.SUPPRESSIONS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: SuppressionListOptions = {}): AsyncGenerator<SuppressionResource, void, undefined> =>
        IteratePages<SuppressionResource>(transport, API_PATHS.SUPPRESSIONS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<SuppressionResource> =>
        transport.request<SuppressionResource>(RequestPath(API_PATHS.SUPPRESSION, { id }), { signal: options.signal, apiKey: options.apiKey }),

    add: (body: SuppressionAdd, options: RequestScope = {}): Promise<SuppressionResource> =>
        transport.request<SuppressionResource>(API_PATHS.SUPPRESSIONS, {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    remove: (id: string, options: RequestScope = {}): Promise<RemovedSuppressionResource> =>
        transport.request<RemovedSuppressionResource>(RequestPath(API_PATHS.SUPPRESSION, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listUnsubscribes: (options: UnsubscribeListOptions = {}): Promise<Page<UnsubscribeResource>> =>
        FetchPage<UnsubscribeResource>(
            transport,
            API_PATHS.SUPPRESSION_UNSUBSCRIBES,
            CURSOR_STYLES.CURSOR,
            options,
            UnsubscribeQuery(options)
        ),

    addUnsubscribe: (body: UnsubscribeAdd, options: RequestScope = {}): Promise<UnsubscribeResource> =>
        transport.request<UnsubscribeResource>(API_PATHS.SUPPRESSION_UNSUBSCRIBES, {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removeUnsubscribe: (email: string, options: RequestScope = {}): Promise<RemovedUnsubscribeResource> =>
        transport.request<RemovedUnsubscribeResource>(RequestPath(API_PATHS.SUPPRESSION_UNSUBSCRIBE, { email }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Suppressions