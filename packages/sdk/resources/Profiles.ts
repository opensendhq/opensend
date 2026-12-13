import type {
    CreatedProfileResource,
    DeletedProfileResource,
    IdempotencyScope,
    ProfileCreate,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS } from '@/data/runtime'

const Profiles = (transport: Transport) => ({
    create: (body: ProfileCreate, options: IdempotencyScope = {}): Promise<CreatedProfileResource> =>
        transport.request<CreatedProfileResource>(API_PATHS.PROFILES, {
            method: HTTP_METHODS.POST,
            body,
            idempotent: options.idempotencyKey !== undefined,
            idempotencyKey: options.idempotencyKey,
            repeatable: options.idempotencyKey !== undefined,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedProfileResource> =>
        transport.request<DeletedProfileResource>(RequestPath(API_PATHS.PROFILE, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Profiles
