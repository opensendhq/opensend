import type {
    ActiveWorkspaceResource,
    CreatedWorkspaceResource,
    DeletedWorkspaceResource,
    IdempotencyScope,
    OwnershipOfferResource,
    RequestScope,
    WithdrawnOwnershipOfferResource,
    WorkspaceCreate,
    WorkspaceDeleteOptions,
    WorkspaceListResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const Workspaces = (transport: Transport) => ({
    list: (options: RequestScope = {}): Promise<WorkspaceListResource> =>
        transport.request<WorkspaceListResource>(API_PATHS.WORKSPACES, { signal: options.signal, apiKey: options.apiKey }),

    create: (body: WorkspaceCreate, options: IdempotencyScope = {}): Promise<CreatedWorkspaceResource> =>
        transport.request<CreatedWorkspaceResource>(API_PATHS.WORKSPACES, {
            method: HTTP_METHODS.POST,
            body,
            idempotent: options.idempotencyKey !== undefined,
            idempotencyKey: options.idempotencyKey,
            repeatable: options.idempotencyKey !== undefined,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getActive: (options: RequestScope = {}): Promise<ActiveWorkspaceResource> =>
        transport.request<ActiveWorkspaceResource>(API_PATHS.WORKSPACES_ACTIVE, { signal: options.signal, apiKey: options.apiKey }),

    setActive: (workspaceId: string, options: RequestScope = {}): Promise<ActiveWorkspaceResource> =>
        transport.request<ActiveWorkspaceResource>(API_PATHS.WORKSPACES_ACTIVE, {
            method: HTTP_METHODS.PUT,
            body: { workspaceId },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: WorkspaceDeleteOptions): Promise<DeletedWorkspaceResource> =>
        transport.request<DeletedWorkspaceResource>(RequestPath(API_PATHS.WORKSPACE, { id }), {
            method: HTTP_METHODS.DELETE,
            query: { [QUERY_KEYS.CONFIRM]: options.confirm },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getOwnershipOffer: (id: string, options: RequestScope = {}): Promise<OwnershipOfferResource> =>
        transport.request<OwnershipOfferResource>(RequestPath(API_PATHS.WORKSPACE_OWNERSHIP_OFFER, { id }), { signal: options.signal, apiKey: options.apiKey }),

    offerOwnership: (id: string, userId: string, options: RequestScope = {}): Promise<OwnershipOfferResource> =>
        transport.request<OwnershipOfferResource>(RequestPath(API_PATHS.WORKSPACE_OWNERSHIP_OFFER, { id }), {
            method: HTTP_METHODS.POST,
            body: { userId },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    withdrawOwnershipOffer: (id: string, options: RequestScope = {}): Promise<WithdrawnOwnershipOfferResource> =>
        transport.request<WithdrawnOwnershipOfferResource>(RequestPath(API_PATHS.WORKSPACE_OWNERSHIP_OFFER, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Workspaces