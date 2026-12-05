import type {
    DeletedLabelResource,
    LabelColorResource,
    LabelInput,
    LabelPatch,
    LabelResource,
    LabelTest,
    LabelTestResource,
    ListOptions,
    Page,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchList, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS } from '@/data/runtime'

const Labels = (transport: Transport) => ({
    list: (options: ListOptions = {}): Promise<Page<LabelResource>> =>
        FetchPage<LabelResource>(transport, API_PATHS.LABELS, CURSOR_STYLES.CURSOR, options),

    listAll: (options: ListOptions = {}): Promise<Array<LabelResource>> =>
        CollectAll<LabelResource>(transport, API_PATHS.LABELS, CURSOR_STYLES.CURSOR, options),

    iterate: (options: ListOptions = {}): AsyncGenerator<LabelResource, void, undefined> =>
        IteratePages<LabelResource>(transport, API_PATHS.LABELS, CURSOR_STYLES.CURSOR, options),

    listColors: (options: RequestScope = {}): Promise<Array<LabelColorResource>> =>
        FetchList<LabelColorResource>(transport, API_PATHS.LABEL_COLORS, options),

    get: (id: string, options: RequestScope = {}): Promise<LabelResource> =>
        transport.request<LabelResource>(RequestPath(API_PATHS.LABEL, { id }), { signal: options.signal, apiKey: options.apiKey }),

    create: (body: LabelInput, options: RequestScope = {}): Promise<LabelResource> =>
        transport.request<LabelResource>(API_PATHS.LABELS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: LabelPatch, options: RequestScope = {}): Promise<LabelResource> =>
        transport.request<LabelResource>(RequestPath(API_PATHS.LABEL, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    test: (id: string, body: LabelTest = {}, options: RequestScope = {}): Promise<LabelTestResource> =>
        transport.request<LabelTestResource>(RequestPath(API_PATHS.LABEL_TEST, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedLabelResource> =>
        transport.request<DeletedLabelResource>(RequestPath(API_PATHS.LABEL, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Labels