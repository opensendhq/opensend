import type {
    AudienceBatchAddResource,
    AudienceBatchRemoveResource,
    AudienceContactAdd,
    AudienceContactListOptions,
    AudienceContactResource,
    AudienceContactsBatch,
    AudienceCreate,
    AudienceGrowthOptions,
    AudienceGrowthResource,
    AudienceImport,
    AudienceImportResource,
    AudienceListOptions,
    AudienceMemberResource,
    AudiencePatch,
    AudienceResource,
    DeletedAudienceResource,
    EmptiedAudienceResource,
    Page,
    RemovedAudienceContactResource,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const MemberQuery = (options: AudienceContactListOptions) => ({
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.SOURCE]: options.source,
    [QUERY_KEYS.SORT]: options.sort,
    [QUERY_KEYS.STATUS]: options.statuses?.length ? options.statuses.join(LIST_SEPARATOR) : undefined,
    [QUERY_KEYS.INACTIVE_DAYS]: options.inactiveDays
})

const GrowthQuery = (options: AudienceGrowthOptions) => ({
    [QUERY_KEYS.AUDIENCE_IDS]: options.audienceIds?.join(LIST_SEPARATOR),
    [QUERY_KEYS.DAYS]: options.days,
    [QUERY_KEYS.MINUTES]: options.minutes,
    [QUERY_KEYS.GRAIN]: options.grain,
    [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes,
    [QUERY_KEYS.SINCE]: ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: ToInstant(options.until)
})

const Audiences = (transport: Transport) => ({
    list: (options: AudienceListOptions = {}): Promise<Page<AudienceResource>> =>
        FetchPage<AudienceResource>(transport, API_PATHS.AUDIENCES, CURSOR_STYLES.CURSOR, options),

    listAll: (options: AudienceListOptions = {}): Promise<Array<AudienceResource>> =>
        CollectAll<AudienceResource>(transport, API_PATHS.AUDIENCES, CURSOR_STYLES.CURSOR, options),

    iterate: (options: AudienceListOptions = {}): AsyncGenerator<AudienceResource, void, undefined> =>
        IteratePages<AudienceResource>(transport, API_PATHS.AUDIENCES, CURSOR_STYLES.CURSOR, options),

    growth: (options: AudienceGrowthOptions = {}): Promise<AudienceGrowthResource> =>
        transport.request<AudienceGrowthResource>(API_PATHS.AUDIENCES_GROWTH, {
            query: GrowthQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    get: (id: string, options: RequestScope = {}): Promise<AudienceResource> =>
        transport.request<AudienceResource>(RequestPath(API_PATHS.AUDIENCE, { id }), { signal: options.signal, apiKey: options.apiKey }),

    create: (body: AudienceCreate, options: RequestScope = {}): Promise<AudienceResource> =>
        transport.request<AudienceResource>(API_PATHS.AUDIENCES, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: AudiencePatch, options: RequestScope = {}): Promise<AudienceResource> =>
        transport.request<AudienceResource>(RequestPath(API_PATHS.AUDIENCE, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedAudienceResource> =>
        transport.request<DeletedAudienceResource>(RequestPath(API_PATHS.AUDIENCE, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    empty: (id: string, options: RequestScope = {}): Promise<EmptiedAudienceResource> =>
        transport.request<EmptiedAudienceResource>(RequestPath(API_PATHS.AUDIENCE_EMPTY, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listContacts: (id: string, options: AudienceContactListOptions = {}): Promise<Page<AudienceContactResource>> =>
        FetchPage<AudienceContactResource>(transport, RequestPath(API_PATHS.AUDIENCE_CONTACTS, { id }), CURSOR_STYLES.CURSOR, options, MemberQuery(options)),

    listAllContacts: (id: string, options: AudienceContactListOptions = {}): Promise<Array<AudienceContactResource>> =>
        CollectAll<AudienceContactResource>(transport, RequestPath(API_PATHS.AUDIENCE_CONTACTS, { id }), CURSOR_STYLES.CURSOR, options, MemberQuery(options)),

    iterateContacts: (id: string, options: AudienceContactListOptions = {}): AsyncGenerator<AudienceContactResource, void, undefined> =>
        IteratePages<AudienceContactResource>(transport, RequestPath(API_PATHS.AUDIENCE_CONTACTS, { id }), CURSOR_STYLES.CURSOR, options, MemberQuery(options)),

    addContact: (id: string, body: AudienceContactAdd, options: RequestScope = {}): Promise<AudienceMemberResource> =>
        transport.request<AudienceMemberResource>(RequestPath(API_PATHS.AUDIENCE_CONTACTS, { id }), {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removeContact: (id: string, email: string, options: RequestScope = {}): Promise<RemovedAudienceContactResource> =>
        transport.request<RemovedAudienceContactResource>(RequestPath(API_PATHS.AUDIENCE_CONTACT, { id, email }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    addContacts: (id: string, body: AudienceContactsBatch, options: RequestScope = {}): Promise<AudienceBatchAddResource> =>
        transport.request<AudienceBatchAddResource>(RequestPath(API_PATHS.AUDIENCE_CONTACTS_BATCH, { id }), {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removeContacts: (id: string, body: AudienceContactsBatch, options: RequestScope = {}): Promise<AudienceBatchRemoveResource> =>
        transport.request<AudienceBatchRemoveResource>(RequestPath(API_PATHS.AUDIENCE_CONTACTS_BATCH_REMOVE, { id }), {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    importContacts: (id: string, body: AudienceImport, options: RequestScope = {}): Promise<AudienceImportResource> =>
        transport.request<AudienceImportResource>(RequestPath(API_PATHS.AUDIENCE_IMPORT, { id }), {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Audiences