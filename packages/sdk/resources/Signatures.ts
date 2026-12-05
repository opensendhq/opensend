import type {
    DeletedSignatureResource,
    Page,
    PageEnvelope,
    RequestScope,
    SignatureCopy,
    SignatureInput,
    SignatureListOptions,
    SignaturePatch,
    SignatureResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const ListQuery = (options: SignatureListOptions) => ({
    [QUERY_KEYS.ADDRESS]: options.address,
    [QUERY_KEYS.FROM]: options.from
})

const Signatures = (transport: Transport) => ({
    list: (options: SignatureListOptions = {}): Promise<Page<SignatureResource>> =>
        FetchPage<SignatureResource>(transport, API_PATHS.SIGNATURES, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: SignatureListOptions = {}): Promise<Array<SignatureResource>> =>
        CollectAll<SignatureResource>(transport, API_PATHS.SIGNATURES, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: SignatureListOptions = {}): AsyncGenerator<SignatureResource, void, undefined> =>
        IteratePages<SignatureResource>(transport, API_PATHS.SIGNATURES, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<SignatureResource> =>
        transport.request<SignatureResource>(RequestPath(API_PATHS.SIGNATURE, { id }), { signal: options.signal, apiKey: options.apiKey }),

    create: (body: SignatureInput, options: RequestScope = {}): Promise<SignatureResource> =>
        transport.request<SignatureResource>(API_PATHS.SIGNATURES, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: SignaturePatch, options: RequestScope = {}): Promise<SignatureResource> =>
        transport.request<SignatureResource>(RequestPath(API_PATHS.SIGNATURE, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedSignatureResource> =>
        transport.request<DeletedSignatureResource>(RequestPath(API_PATHS.SIGNATURE, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    copy: async (id: string, body: SignatureCopy, options: RequestScope = {}): Promise<Array<SignatureResource>> => {
        const payload = await transport.request<PageEnvelope | undefined>(RequestPath(API_PATHS.SIGNATURE_COPY, { id }), {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })

        return (payload?.data ?? []) as Array<SignatureResource>
    }
})

export default Signatures