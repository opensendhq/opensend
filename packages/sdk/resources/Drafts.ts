import type {
    DeletedDraftResource,
    DraftCreate,
    DraftInput,
    DraftListOptions,
    DraftResource,
    DraftSummaryResource,
    Page,
    RequestScope,
    SavedDraftResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { DraftToWire } from '@/resources/drafts/DraftToWire'

const ListQuery = (options: DraftListOptions) => ({ [QUERY_KEYS.QUERY]: options.query })

const Drafts = (transport: Transport) => ({
    list: (options: DraftListOptions = {}): Promise<Page<DraftSummaryResource>> =>
        FetchPage<DraftSummaryResource>(transport, API_PATHS.DRAFTS, CURSOR_STYLES.PAGE_TOKEN, options, ListQuery(options)),

    listAll: (options: DraftListOptions = {}): Promise<Array<DraftSummaryResource>> =>
        CollectAll<DraftSummaryResource>(transport, API_PATHS.DRAFTS, CURSOR_STYLES.PAGE_TOKEN, options, ListQuery(options)),

    iterate: (options: DraftListOptions = {}): AsyncGenerator<DraftSummaryResource, void, undefined> =>
        IteratePages<DraftSummaryResource>(transport, API_PATHS.DRAFTS, CURSOR_STYLES.PAGE_TOKEN, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<DraftResource> =>
        transport.request<DraftResource>(RequestPath(API_PATHS.DRAFT, { id }), { signal: options.signal, apiKey: options.apiKey }),

    create: (body: DraftCreate, options: RequestScope = {}): Promise<SavedDraftResource> =>
        transport.request<SavedDraftResource>(API_PATHS.DRAFTS, {
            method: HTTP_METHODS.POST,
            body: DraftToWire(body),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, body: DraftInput, options: RequestScope = {}): Promise<SavedDraftResource> =>
        transport.request<SavedDraftResource>(RequestPath(API_PATHS.DRAFT, { id }), {
            method: HTTP_METHODS.PATCH,
            body: DraftToWire(body),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedDraftResource> =>
        transport.request<DeletedDraftResource>(RequestPath(API_PATHS.DRAFT, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Drafts