import type { DeletedDnsConnectionResource, DnsConnectionDetailResource, DnsConnectionListResource, DnsConnectionStartResource, RequestScope } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS } from '@/data/runtime'

const DnsConnections = (transport: Transport) => ({
    list: (options: RequestScope = {}): Promise<DnsConnectionListResource> =>
        transport.request<DnsConnectionListResource>(API_PATHS.DNS_CONNECTIONS, { signal: options.signal, apiKey: options.apiKey }),

    start: (options: RequestScope = {}): Promise<DnsConnectionStartResource> =>
        transport.request<DnsConnectionStartResource>(API_PATHS.DNS_CONNECTIONS, {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    get: (id: string, options: RequestScope = {}): Promise<DnsConnectionDetailResource> =>
        transport.request<DnsConnectionDetailResource>(RequestPath(API_PATHS.DNS_CONNECTION, { id }), { signal: options.signal, apiKey: options.apiKey }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedDnsConnectionResource> =>
        transport.request<DeletedDnsConnectionResource>(RequestPath(API_PATHS.DNS_CONNECTION, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default DnsConnections