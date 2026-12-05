import type {
    ConnectedMailboxConnect,
    ConnectedMailboxListOptions,
    ConnectedMailboxPatch,
    ConnectedMailboxResource,
    ConnectedMailboxSettingsResource,
    DeletedConnectedMailboxResource,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { FetchList } from '@/core'
import RequestPath from '@/core/RequestPath'
import SearchQuery from '@/core/SearchQuery'

import { HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const ConnectedMailboxes = (transport: Transport) => ({
    list: (options: ConnectedMailboxListOptions = {}): Promise<Array<ConnectedMailboxResource>> =>
        FetchList<ConnectedMailboxResource>(transport, API_PATHS.CONNECTED_MAILBOXES, options, SearchQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<ConnectedMailboxResource> =>
        transport.request<ConnectedMailboxResource>(RequestPath(API_PATHS.CONNECTED_MAILBOX, { id }), { signal: options.signal, apiKey: options.apiKey }),

    discover: (email: string, options: RequestScope = {}): Promise<ConnectedMailboxSettingsResource> =>
        transport.request<ConnectedMailboxSettingsResource>(API_PATHS.CONNECTED_MAILBOX_SETTINGS, {
            query: { [QUERY_KEYS.EMAIL]: email },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    connect: (body: ConnectedMailboxConnect, options: RequestScope = {}): Promise<ConnectedMailboxResource> =>
        transport.request<ConnectedMailboxResource>(API_PATHS.CONNECTED_MAILBOXES, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: ConnectedMailboxPatch, options: RequestScope = {}): Promise<ConnectedMailboxResource> =>
        transport.request<ConnectedMailboxResource>(RequestPath(API_PATHS.CONNECTED_MAILBOX, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    sync: (id: string, options: RequestScope = {}): Promise<ConnectedMailboxResource> =>
        transport.request<ConnectedMailboxResource>(RequestPath(API_PATHS.CONNECTED_MAILBOX_SYNC, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    disconnect: (id: string, options: RequestScope = {}): Promise<DeletedConnectedMailboxResource> =>
        transport.request<DeletedConnectedMailboxResource>(RequestPath(API_PATHS.CONNECTED_MAILBOX, { id }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default ConnectedMailboxes