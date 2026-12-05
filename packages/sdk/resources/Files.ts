import type {
    DeletedFileResource,
    FileBatchDeleteResource,
    FileLinkCreateOptions,
    FileLinkResource,
    FileLinkRevocationResource,
    FileListOptions,
    FileResource,
    FileStatsResource,
    FileUploadOptions,
    ListOptions,
    Page,
    RawBody,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'
import { ImageTimeout } from '@/resources/images/ImageTimeout'
import { UploadName, UploadTimeout, UploadType } from '@/resources/uploads/RawUpload'

const ListQuery = (options: FileListOptions) => ({
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.KIND]: options.kind,
    [QUERY_KEYS.DIRECTION]: options.direction,
    [QUERY_KEYS.ADDRESS]: options.address,
    [QUERY_KEYS.SINCE]: ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: ToInstant(options.until),
    [QUERY_KEYS.SORT]: options.sort
})

const Files = (transport: Transport) => ({
    list: (options: FileListOptions = {}): Promise<Page<FileResource>> =>
        FetchPage<FileResource>(transport, API_PATHS.FILES, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: FileListOptions = {}): Promise<Array<FileResource>> =>
        CollectAll<FileResource>(transport, API_PATHS.FILES, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: FileListOptions = {}): AsyncGenerator<FileResource, void, undefined> =>
        IteratePages<FileResource>(transport, API_PATHS.FILES, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<FileResource> =>
        transport.request<FileResource>(RequestPath(API_PATHS.FILE, { id }), { signal: options.signal, apiKey: options.apiKey }),

    stats: (options: RequestScope = {}): Promise<FileStatsResource> =>
        transport.request<FileStatsResource>(API_PATHS.FILES_STATS, { signal: options.signal, apiKey: options.apiKey }),

    download: (id: string, options: RequestScope = {}): Promise<Uint8Array> =>
        transport.request<Uint8Array>(RequestPath(API_PATHS.FILE_CONTENT, { id }), {
            binary: true,
            timeoutMs: ImageTimeout(transport),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listLinks: (id: string, options: ListOptions = {}): Promise<Page<FileLinkResource>> =>
        FetchPage<FileLinkResource>(transport, RequestPath(API_PATHS.FILE_LINKS, { id }), CURSOR_STYLES.CURSOR, options),

    listAllLinks: (id: string, options: ListOptions = {}): Promise<Array<FileLinkResource>> =>
        CollectAll<FileLinkResource>(transport, RequestPath(API_PATHS.FILE_LINKS, { id }), CURSOR_STYLES.CURSOR, options),

    iterateLinks: (id: string, options: ListOptions = {}): AsyncGenerator<FileLinkResource, void, undefined> =>
        IteratePages<FileLinkResource>(transport, RequestPath(API_PATHS.FILE_LINKS, { id }), CURSOR_STYLES.CURSOR, options),

    createLink: (id: string, options: FileLinkCreateOptions = {}): Promise<FileLinkResource> =>
        transport.request<FileLinkResource>(RequestPath(API_PATHS.FILE_LINKS, { id }), {
            method: HTTP_METHODS.POST,
            body: { ...(options.domain ? { domain: options.domain } : {}), reuse: options.reuse },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    revokeLink: (id: string, linkId: string, options: RequestScope = {}): Promise<FileLinkResource> =>
        transport.request<FileLinkResource>(RequestPath(API_PATHS.FILE_LINK, { id, linkId }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    revokeAllLinks: (id: string, options: RequestScope = {}): Promise<FileLinkRevocationResource> =>
        transport.request<FileLinkRevocationResource>(RequestPath(API_PATHS.FILE_LINKS, { id }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    upload: (data: RawBody, options: FileUploadOptions): Promise<FileResource> =>
        transport.request<FileResource>(API_PATHS.FILES, {
            method: HTTP_METHODS.POST,
            query: { [QUERY_KEYS.FILENAME]: UploadName(options) },
            raw: data,
            contentType: UploadType(data, options),
            timeoutMs: UploadTimeout(transport, options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedFileResource> =>
        transport.request<DeletedFileResource>(RequestPath(API_PATHS.FILE, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteMany: (ids: Array<string>, options: RequestScope = {}): Promise<FileBatchDeleteResource> =>
        transport.request<FileBatchDeleteResource>(API_PATHS.FILES_BATCH_DELETE, {
            method: HTTP_METHODS.POST,
            body: { ids },
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Files