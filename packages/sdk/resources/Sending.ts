import type { DedicatedIpListResource, DedicatedIpResource, RequestScope, SendStream, SendingStreamListResource, SendingStreamResource } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS } from '@/data/runtime'

const Sending = (transport: Transport) => ({
    listStreams: (options: RequestScope = {}): Promise<SendingStreamListResource> =>
        transport.request<SendingStreamListResource>(API_PATHS.SENDING_STREAMS, { signal: options.signal, apiKey: options.apiKey }),

    resumeStream: (stream: SendStream, options: RequestScope = {}): Promise<SendingStreamResource> =>
        transport.request<SendingStreamResource>(RequestPath(API_PATHS.SENDING_STREAM_RESUME, { stream }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listDedicatedIps: (options: RequestScope = {}): Promise<DedicatedIpListResource> =>
        transport.request<DedicatedIpListResource>(API_PATHS.SENDING_DEDICATED_IPS, { signal: options.signal, apiKey: options.apiKey }),

    getDedicatedIp: (ip: string, options: RequestScope = {}): Promise<DedicatedIpResource> =>
        transport.request<DedicatedIpResource>(RequestPath(API_PATHS.SENDING_DEDICATED_IP, { ip }), { signal: options.signal, apiKey: options.apiKey })
})

export default Sending