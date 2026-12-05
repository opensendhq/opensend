import type {
    RequestScope,
    SharedCopyResource,
    SharedItemResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS } from '@/data/runtime'

const Shared = (transport: Transport) => ({
    get: (token: string, options: RequestScope = {}): Promise<SharedItemResource> =>
        transport.request<SharedItemResource>(RequestPath(API_PATHS.SHARED_ITEM, { token }), { signal: options.signal, apiKey: options.apiKey }),

    copy: (token: string, options: RequestScope = {}): Promise<SharedCopyResource> =>
        transport.request<SharedCopyResource>(RequestPath(API_PATHS.SHARED_ITEM_COPY, { token }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Shared