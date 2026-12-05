import type {
    DeletedRoleResource,
    ListOptions,
    Page,
    PermissionResource,
    RequestScope,
    RoleCreate,
    RoleDeleteOptions,
    RolePatch,
    RoleResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchList, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const Roles = (transport: Transport) => ({
    list: (options: ListOptions = {}): Promise<Page<RoleResource>> =>
        FetchPage<RoleResource>(transport, API_PATHS.ROLES, CURSOR_STYLES.CURSOR, options),

    listAll: (options: ListOptions = {}): Promise<Array<RoleResource>> =>
        CollectAll<RoleResource>(transport, API_PATHS.ROLES, CURSOR_STYLES.CURSOR, options),

    iterate: (options: ListOptions = {}): AsyncGenerator<RoleResource, void, undefined> =>
        IteratePages<RoleResource>(transport, API_PATHS.ROLES, CURSOR_STYLES.CURSOR, options),

    get: (id: string, options: RequestScope = {}): Promise<RoleResource> =>
        transport.request<RoleResource>(RequestPath(API_PATHS.ROLE, { id }), { signal: options.signal, apiKey: options.apiKey }),

    create: (body: RoleCreate, options: RequestScope = {}): Promise<RoleResource> =>
        transport.request<RoleResource>(API_PATHS.ROLES, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: RolePatch, options: RequestScope = {}): Promise<RoleResource> =>
        transport.request<RoleResource>(RequestPath(API_PATHS.ROLE, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RoleDeleteOptions = {}): Promise<DeletedRoleResource> =>
        transport.request<DeletedRoleResource>(RequestPath(API_PATHS.ROLE, { id }), {
            method: HTTP_METHODS.DELETE,
            query: { [QUERY_KEYS.REASSIGN_TO]: options.reassignTo },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listPermissions: (options: RequestScope = {}): Promise<Array<PermissionResource>> =>
        FetchList<PermissionResource>(transport, API_PATHS.ROLE_PERMISSIONS, options)
})

export default Roles