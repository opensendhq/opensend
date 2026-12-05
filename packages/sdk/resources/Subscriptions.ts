import type {
    DomainUnsubscribeResultResource,
    RequestScope,
    SubscriptionBatchKeepResource,
    SubscriptionBatchMoveResource,
    SubscriptionBatchUnsubscribeResource,
    SubscriptionDomainListResource,
    SubscriptionDomainUnsubscribe,
    SubscriptionKeep,
    SubscriptionListOptions,
    SubscriptionListResource,
    SubscriptionMove,
    SubscriptionMoveMany,
    SubscriptionMoveResultResource,
    SubscriptionUnsubscribe,
    UnsubscribeResultResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const ListQuery = (options: SubscriptionListOptions) => ({
    [QUERY_KEYS.STATUS]: options.status,
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.SORT]: options.sort,
    [QUERY_KEYS.SUGGESTED]: options.suggested,
    [QUERY_KEYS.LIMIT]: options.limit,
    [QUERY_KEYS.OFFSET]: options.offset,
    [QUERY_KEYS.ADDRESS]: options.address
})

const Subscriptions = (transport: Transport) => ({
    list: (options: SubscriptionListOptions = {}): Promise<SubscriptionListResource> =>
        transport.request<SubscriptionListResource>(API_PATHS.SUBSCRIPTIONS, {
            query: ListQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listDomains: (options: SubscriptionListOptions = {}): Promise<SubscriptionDomainListResource> =>
        transport.request<SubscriptionDomainListResource>(API_PATHS.SUBSCRIPTION_DOMAINS, {
            query: ListQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    unsubscribe: (id: string, body: SubscriptionUnsubscribe = {}, options: RequestScope = {}): Promise<UnsubscribeResultResource> =>
        transport.request<UnsubscribeResultResource>(RequestPath(API_PATHS.SUBSCRIPTION_UNSUBSCRIBE, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    unsubscribeDomain: (domain: string, body: SubscriptionDomainUnsubscribe = {}, options: RequestScope = {}): Promise<DomainUnsubscribeResultResource> =>
        transport.request<DomainUnsubscribeResultResource>(RequestPath(API_PATHS.SUBSCRIPTION_DOMAIN_UNSUBSCRIBE, { domain }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    move: (id: string, body: SubscriptionMove, options: RequestScope = {}): Promise<SubscriptionMoveResultResource> =>
        transport.request<SubscriptionMoveResultResource>(RequestPath(API_PATHS.SUBSCRIPTION_MOVE, { id }), {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    keep: (ids: Array<string>, body: SubscriptionKeep = {}, options: RequestScope = {}): Promise<SubscriptionBatchKeepResource> =>
        transport.request<SubscriptionBatchKeepResource>(API_PATHS.SUBSCRIPTIONS_BATCH_KEEP, {
            method: HTTP_METHODS.POST,
            body: { ids, ...body },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    unsubscribeMany: (ids: Array<string>, body: SubscriptionUnsubscribe = {}, options: RequestScope = {}): Promise<SubscriptionBatchUnsubscribeResource> =>
        transport.request<SubscriptionBatchUnsubscribeResource>(API_PATHS.SUBSCRIPTIONS_BATCH_UNSUBSCRIBE, {
            method: HTTP_METHODS.POST,
            body: { ids, ...body },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    moveMany: (ids: Array<string>, body: SubscriptionMoveMany, options: RequestScope = {}): Promise<SubscriptionBatchMoveResource> =>
        transport.request<SubscriptionBatchMoveResource>(API_PATHS.SUBSCRIPTIONS_BATCH_MOVE, {
            method: HTTP_METHODS.POST,
            body: { ids, ...body },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Subscriptions