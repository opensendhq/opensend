import type {
    DeletedShareLinkResource,
    Page,
    RequestScope,
    ShareKind,
    ShareLinkListOptions,
    ShareLinkResource,
    ShareLinkSet
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const ListQuery = (options: ShareLinkListOptions) => ({
    [QUERY_KEYS.KIND]: options.kind
})

const ShareLinks = (transport: Transport) => ({
    list: (options: ShareLinkListOptions = {}): Promise<Page<ShareLinkResource>> =>
        FetchPage<ShareLinkResource>(transport, API_PATHS.SHARE_LINKS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: ShareLinkListOptions = {}): Promise<Array<ShareLinkResource>> =>
        CollectAll<ShareLinkResource>(transport, API_PATHS.SHARE_LINKS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: ShareLinkListOptions = {}): AsyncGenerator<ShareLinkResource, void, undefined> =>
        IteratePages<ShareLinkResource>(transport, API_PATHS.SHARE_LINKS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    get: (kind: ShareKind, itemId: string, options: RequestScope = {}): Promise<ShareLinkResource> =>
        transport.request<ShareLinkResource>(RequestPath(API_PATHS.SHARE_LINK, { kind, itemId }), { signal: options.signal, apiKey: options.apiKey }),

    set: (kind: ShareKind, itemId: string, body: ShareLinkSet = {}, options: RequestScope = {}): Promise<ShareLinkResource> =>
        transport.request<ShareLinkResource>(RequestPath(API_PATHS.SHARE_LINK, { kind, itemId }), {
            method: HTTP_METHODS.PUT,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (kind: ShareKind, itemId: string, options: RequestScope = {}): Promise<DeletedShareLinkResource> =>
        transport.request<DeletedShareLinkResource>(RequestPath(API_PATHS.SHARE_LINK, { kind, itemId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default ShareLinks