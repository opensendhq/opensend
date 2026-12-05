import type {
    ImportChunkResource,
    ImportCreate,
    ImportFailurePage,
    ImportFailuresOptions,
    ImportFilesInput,
    ImportListOptions,
    ImportResource,
    ImportResumeInput,
    ImportUploadResource,
    MailboxCheckInput,
    MailboxCheckResource,
    MailboxConnectInput,
    MailboxSettingsResource,
    Page,
    RawBody,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { ImageTimeout } from '@/resources/images/ImageTimeout'

const ListQuery = (options: ImportListOptions) => ({
    addressId: options.addressId,
    [QUERY_KEYS.SOURCE]: options.source,
    [QUERY_KEYS.STATUS]: options.status,
    [QUERY_KEYS.SEARCH]: options.search
})

const SizeOf = (data: RawBody): number => data instanceof Blob ? data.size : data.byteLength

const SliceOf = (data: RawBody, start: number, end: number): RawBody => {
    if (data instanceof Blob) return data.slice(start, end)
    if (data instanceof Uint8Array) return data.subarray(start, end)

    return new Uint8Array(data, start, end - start)
}

const Imports = (transport: Transport) => {
    const create = (body: ImportCreate, options: RequestScope = {}): Promise<ImportResource> =>
        transport.request<ImportResource>(API_PATHS.IMPORTS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        })

    const uploadChunk = (id: string, file: number, chunk: number, data: RawBody, options: RequestScope = {}): Promise<ImportChunkResource> =>
        transport.request<ImportChunkResource>(RequestPath(API_PATHS.IMPORT_FILE_CHUNK, { id, file, chunk }), {
            method: HTTP_METHODS.PUT,
            raw: data,
            repeatable: true,
            timeoutMs: ImageTimeout(transport),
            signal: options.signal,
            apiKey: options.apiKey
        })

    const start = (id: string, options: RequestScope = {}): Promise<ImportResource> =>
        transport.request<ImportResource>(RequestPath(API_PATHS.IMPORT_START, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })

    return {
        list: (options: ImportListOptions = {}): Promise<Page<ImportResource>> =>
            FetchPage<ImportResource>(transport, API_PATHS.IMPORTS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

        listAll: (options: ImportListOptions = {}): Promise<Array<ImportResource>> =>
            CollectAll<ImportResource>(transport, API_PATHS.IMPORTS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

        iterate: (options: ImportListOptions = {}): AsyncGenerator<ImportResource, void, undefined> =>
            IteratePages<ImportResource>(transport, API_PATHS.IMPORTS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

        get: (id: string, options: RequestScope = {}): Promise<ImportResource> =>
            transport.request<ImportResource>(RequestPath(API_PATHS.IMPORT, { id }), { signal: options.signal, apiKey: options.apiKey }),

        create,

        uploadState: (id: string, options: RequestScope = {}): Promise<ImportUploadResource> =>
            transport.request<ImportUploadResource>(RequestPath(API_PATHS.IMPORT_UPLOAD, { id }), {
                signal: options.signal,
                apiKey: options.apiKey
            }),

        uploadChunk,

        start,

        cancel: (id: string, options: RequestScope = {}): Promise<ImportResource> =>
            transport.request<ImportResource>(RequestPath(API_PATHS.IMPORT_CANCEL, { id }), {
                method: HTTP_METHODS.POST,
                signal: options.signal,
                apiKey: options.apiKey
            }),

        listFailures: (id: string, options: ImportFailuresOptions = {}): Promise<ImportFailurePage> =>
            transport.request<ImportFailurePage>(RequestPath(API_PATHS.IMPORT_FAILURES, { id }), {
                query: { after: options.after, limit: options.limit },
                signal: options.signal,
                apiKey: options.apiKey
            }),

        deleteUpload: (id: string, options: RequestScope = {}): Promise<ImportResource> =>
            transport.request<ImportResource>(RequestPath(API_PATHS.IMPORT_UPLOAD, { id }), {
                method: HTTP_METHODS.DELETE,
                signal: options.signal,
                apiKey: options.apiKey
            }),

        discoverMailbox: (email: string, options: RequestScope = {}): Promise<MailboxSettingsResource> =>
            transport.request<MailboxSettingsResource>(API_PATHS.IMPORT_MAILBOX_SETTINGS, {
                query: { [QUERY_KEYS.EMAIL]: email },
                signal: options.signal,
                apiKey: options.apiKey
            }),

        checkMailbox: (body: MailboxCheckInput, options: RequestScope = {}): Promise<MailboxCheckResource> =>
            transport.request<MailboxCheckResource>(API_PATHS.IMPORT_MAILBOX_CHECK, {
                method: HTTP_METHODS.POST,
                body,
                signal: options.signal,
                apiKey: options.apiKey
            }),

        connectMailbox: (body: MailboxConnectInput, options: RequestScope = {}): Promise<ImportResource> =>
            transport.request<ImportResource>(API_PATHS.IMPORT_MAILBOX, {
                method: HTTP_METHODS.POST,
                body,
                signal: options.signal,
                apiKey: options.apiKey
            }),

        resume: (id: string, body: ImportResumeInput = {}, options: RequestScope = {}): Promise<ImportResource> =>
            transport.request<ImportResource>(RequestPath(API_PATHS.IMPORT_RESUME, { id }), {
                method: HTTP_METHODS.POST,
                body,
                signal: options.signal,
                apiKey: options.apiKey
            }),

        importFiles: async (input: ImportFilesInput, options: RequestScope = {}): Promise<ImportResource> => {
            const created = await create({
                addressId: input.addressId,
                files: input.files.map(file => ({ name: file.name, bytes: SizeOf(file.data) })),
                options: input.options
            }, options)

            if (input.files.length === 0) return created

            const total = created.totalBytes
            let uploaded = 0

            for (const [index, file] of input.files.entries()) {
                const chunks = created.files[index]?.chunks ?? 1

                for (let chunk = 0; chunk < chunks; chunk++) {
                    const begin = chunk * created.chunkBytes
                    const end = Math.min(SizeOf(file.data), begin + created.chunkBytes)

                    await uploadChunk(created.id, index, chunk, SliceOf(file.data, begin, end), options)

                    uploaded += end - begin
                    input.onProgress?.(uploaded, total)
                }
            }

            return start(created.id, options)
        }
    }
}

export default Imports