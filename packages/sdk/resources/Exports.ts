import type { ExportListOptions, ExportListResource, ExportPreviewResource, ExportResource, RequestScope } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { ImageTimeout } from '@/resources/images/ImageTimeout'

const Exports = (transport: Transport) => ({
    preview: (options: RequestScope = {}): Promise<ExportPreviewResource> =>
        transport.request<ExportPreviewResource>(API_PATHS.MAILBOX_EXPORTS_PREVIEW, { signal: options.signal, apiKey: options.apiKey }),

    list: (options: ExportListOptions = {}): Promise<ExportListResource> =>
        transport.request<ExportListResource>(API_PATHS.MAILBOX_EXPORTS, {
            query: { [QUERY_KEYS.LIMIT]: options.limit, [QUERY_KEYS.OFFSET]: options.offset },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    get: (id: string, options: RequestScope = {}): Promise<ExportResource> =>
        transport.request<ExportResource>(RequestPath(API_PATHS.MAILBOX_EXPORT, { id }), { signal: options.signal, apiKey: options.apiKey }),

    start: (options: RequestScope = {}): Promise<ExportResource> =>
        transport.request<ExportResource>(API_PATHS.MAILBOX_EXPORTS, {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    download: (id: string, options: RequestScope = {}): Promise<Uint8Array> =>
        transport.request<Uint8Array>(RequestPath(API_PATHS.MAILBOX_EXPORT_CONTENT, { id }), {
            binary: true,
            timeoutMs: ImageTimeout(transport),
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Exports