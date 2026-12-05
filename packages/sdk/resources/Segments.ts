import type {
    DeletedSegmentResource,
    RequestScope,
    SegmentCreate,
    SegmentPatch,
    SegmentPreviewInput,
    SegmentPreviewResource,
    SegmentResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { FetchList } from '@/core'
import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS } from '@/data/runtime'

const Segments = (transport: Transport) => ({
    list: (options: RequestScope = {}): Promise<Array<SegmentResource>> =>
        FetchList<SegmentResource>(transport, API_PATHS.SEGMENTS, options),

    get: (id: string, options: RequestScope = {}): Promise<SegmentResource> =>
        transport.request<SegmentResource>(RequestPath(API_PATHS.SEGMENT, { id }), {
            signal: options.signal,
            apiKey: options.apiKey
        }),

    create: (body: SegmentCreate, options: RequestScope = {}): Promise<SegmentResource> =>
        transport.request<SegmentResource>(API_PATHS.SEGMENTS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: SegmentPatch, options: RequestScope = {}): Promise<SegmentResource> =>
        transport.request<SegmentResource>(RequestPath(API_PATHS.SEGMENT, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedSegmentResource> =>
        transport.request<DeletedSegmentResource>(RequestPath(API_PATHS.SEGMENT, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    preview: (body: SegmentPreviewInput, options: RequestScope = {}): Promise<SegmentPreviewResource> =>
        transport.request<SegmentPreviewResource>(API_PATHS.SEGMENTS_PREVIEW, {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Segments