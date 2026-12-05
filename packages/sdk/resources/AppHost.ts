import type {
    AppHostResource,
    AppHostSet,
    DeletedAppHostResource,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { HTTP_METHODS } from '@/data/runtime'

const AppHost = (transport: Transport) => ({
    get: (options: RequestScope = {}): Promise<AppHostResource> =>
        transport.request<AppHostResource>(API_PATHS.APP_HOST, { signal: options.signal, apiKey: options.apiKey }),

    set: (body: AppHostSet, options: RequestScope = {}): Promise<AppHostResource> =>
        transport.request<AppHostResource>(API_PATHS.APP_HOST, {
            method: HTTP_METHODS.PUT,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    verify: (options: RequestScope = {}): Promise<AppHostResource> =>
        transport.request<AppHostResource>(API_PATHS.APP_HOST_VERIFY, {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (options: RequestScope = {}): Promise<DeletedAppHostResource> =>
        transport.request<DeletedAppHostResource>(API_PATHS.APP_HOST, {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default AppHost