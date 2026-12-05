import type {
    ConnectorActionDetailResource,
    ConnectorActionListOptions,
    ConnectorActionResource,
    ConnectorActionRun,
    ConnectorAppListOptions,
    ConnectorAppResource,
    ConnectorCallListOptions,
    ConnectorCallResource,
    ConnectorCategoryResource,
    ConnectorConnect,
    ConnectorLinkResource,
    ConnectorListOptions,
    ConnectorPatch,
    ConnectorResource,
    ConnectorRunResource,
    DeletedConnectorResource,
    Page,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchList, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const AppQuery = (options: ConnectorAppListOptions) => ({
    [QUERY_KEYS.SEARCH]: options.search,
    [QUERY_KEYS.CATEGORY]: options.category
})

const ListQuery = (options: ConnectorListOptions) => ({
    [QUERY_KEYS.SCOPE]: options.scope,
    [QUERY_KEYS.STATUS]: options.status,
    [QUERY_KEYS.APP]: options.app
})

const ActionQuery = (options: ConnectorActionListOptions) => ({
    [QUERY_KEYS.SEARCH]: options.search,
    [QUERY_KEYS.LIMIT]: options.limit
})

const CallQuery = (options: ConnectorCallListOptions) => ({
    [QUERY_KEYS.CONNECTOR_ID]: options.connectorId,
    [QUERY_KEYS.SCOPE]: options.scope
})

const Connectors = (transport: Transport) => ({
    listApps: (options: ConnectorAppListOptions = {}): Promise<Page<ConnectorAppResource>> =>
        FetchPage<ConnectorAppResource>(transport, API_PATHS.CONNECTOR_APPS, CURSOR_STYLES.CURSOR, options, AppQuery(options)),

    listAllApps: (options: ConnectorAppListOptions = {}): Promise<Array<ConnectorAppResource>> =>
        CollectAll<ConnectorAppResource>(transport, API_PATHS.CONNECTOR_APPS, CURSOR_STYLES.CURSOR, options, AppQuery(options)),

    iterateApps: (options: ConnectorAppListOptions = {}): AsyncGenerator<ConnectorAppResource, void, undefined> =>
        IteratePages<ConnectorAppResource>(transport, API_PATHS.CONNECTOR_APPS, CURSOR_STYLES.CURSOR, options, AppQuery(options)),

    getApp: (slug: string, options: RequestScope = {}): Promise<ConnectorAppResource> =>
        transport.request<ConnectorAppResource>(RequestPath(API_PATHS.CONNECTOR_APP, { slug }), { signal: options.signal, apiKey: options.apiKey }),

    listCategories: (options: RequestScope = {}): Promise<Array<ConnectorCategoryResource>> =>
        FetchList<ConnectorCategoryResource>(transport, API_PATHS.CONNECTOR_CATEGORIES, options),

    list: (options: ConnectorListOptions = {}): Promise<Array<ConnectorResource>> =>
        FetchList<ConnectorResource>(transport, API_PATHS.CONNECTORS, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<ConnectorResource> =>
        transport.request<ConnectorResource>(RequestPath(API_PATHS.CONNECTOR, { id }), { signal: options.signal, apiKey: options.apiKey }),

    connect: (body: ConnectorConnect, options: RequestScope = {}): Promise<ConnectorLinkResource> =>
        transport.request<ConnectorLinkResource>(API_PATHS.CONNECTORS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: ConnectorPatch, options: RequestScope = {}): Promise<ConnectorResource> =>
        transport.request<ConnectorResource>(RequestPath(API_PATHS.CONNECTOR, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    disconnect: (id: string, options: RequestScope = {}): Promise<DeletedConnectorResource> =>
        transport.request<DeletedConnectorResource>(RequestPath(API_PATHS.CONNECTOR, { id }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    reconnect: (id: string, options: RequestScope = {}): Promise<ConnectorLinkResource> =>
        transport.request<ConnectorLinkResource>(RequestPath(API_PATHS.CONNECTOR_RECONNECT, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listActions: (id: string, options: ConnectorActionListOptions = {}): Promise<Array<ConnectorActionResource>> =>
        FetchList<ConnectorActionResource>(transport, RequestPath(API_PATHS.CONNECTOR_ACTIONS, { id }), options, ActionQuery(options)),

    getAction: (id: string, action: string, options: RequestScope = {}): Promise<ConnectorActionDetailResource> =>
        transport.request<ConnectorActionDetailResource>(RequestPath(API_PATHS.CONNECTOR_ACTION, { id, action }), { signal: options.signal, apiKey: options.apiKey }),

    runAction: (id: string, action: string, body: ConnectorActionRun = {}, options: RequestScope = {}): Promise<ConnectorRunResource> =>
        transport.request<ConnectorRunResource>(RequestPath(API_PATHS.CONNECTOR_ACTION_RUN, { id, action }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listCalls: (options: ConnectorCallListOptions = {}): Promise<Page<ConnectorCallResource>> =>
        FetchPage<ConnectorCallResource>(transport, API_PATHS.CONNECTOR_CALLS, CURSOR_STYLES.CURSOR, options, CallQuery(options)),

    listAllCalls: (options: ConnectorCallListOptions = {}): Promise<Array<ConnectorCallResource>> =>
        CollectAll<ConnectorCallResource>(transport, API_PATHS.CONNECTOR_CALLS, CURSOR_STYLES.CURSOR, options, CallQuery(options)),

    iterateCalls: (options: ConnectorCallListOptions = {}): AsyncGenerator<ConnectorCallResource, void, undefined> =>
        IteratePages<ConnectorCallResource>(transport, API_PATHS.CONNECTOR_CALLS, CURSOR_STYLES.CURSOR, options, CallQuery(options))
})

export default Connectors