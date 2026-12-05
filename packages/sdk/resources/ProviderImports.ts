import type {
    Page,
    ProviderImportCreate,
    ProviderImportInspectOptions,
    ProviderImportListOptions,
    ProviderImportResource,
    ProviderInventoryResource,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const ListQuery = (options: ProviderImportListOptions) => ({
    [QUERY_KEYS.SOURCE]: options.source,
    [QUERY_KEYS.STATUS]: options.status,
    [QUERY_KEYS.SEARCH]: options.search
})

const ProviderImports = (transport: Transport) => ({
    inspect: (apiKey: string, options: ProviderImportInspectOptions = {}): Promise<ProviderInventoryResource> =>
        transport.request<ProviderInventoryResource>(API_PATHS.PROVIDER_IMPORTS_INSPECT, {
            method: HTTP_METHODS.POST,
            body: options.provider === undefined ? { apiKey } : { apiKey, provider: options.provider },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    create: (body: ProviderImportCreate, options: RequestScope = {}): Promise<ProviderImportResource> =>
        transport.request<ProviderImportResource>(API_PATHS.PROVIDER_IMPORTS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    list: (options: ProviderImportListOptions = {}): Promise<Page<ProviderImportResource>> =>
        FetchPage<ProviderImportResource>(transport, API_PATHS.PROVIDER_IMPORTS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: ProviderImportListOptions = {}): Promise<Array<ProviderImportResource>> =>
        CollectAll<ProviderImportResource>(transport, API_PATHS.PROVIDER_IMPORTS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: ProviderImportListOptions = {}): AsyncGenerator<ProviderImportResource, void, undefined> =>
        IteratePages<ProviderImportResource>(transport, API_PATHS.PROVIDER_IMPORTS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<ProviderImportResource> =>
        transport.request<ProviderImportResource>(RequestPath(API_PATHS.PROVIDER_IMPORT, { id }), { signal: options.signal, apiKey: options.apiKey }),

    cancel: (id: string, options: RequestScope = {}): Promise<ProviderImportResource> =>
        transport.request<ProviderImportResource>(RequestPath(API_PATHS.PROVIDER_IMPORT_CANCEL, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default ProviderImports