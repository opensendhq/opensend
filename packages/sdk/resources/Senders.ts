import type { RequestScope, SenderProfileResource } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS } from '@/data/runtime'

const Senders = (transport: Transport) => ({
    get: (email: string, options: RequestScope = {}): Promise<SenderProfileResource> =>
        transport.request<SenderProfileResource>(RequestPath(API_PATHS.SENDER, { email }), { signal: options.signal, apiKey: options.apiKey }),

    getAvatar: (email: string, options: RequestScope = {}): Promise<Uint8Array> =>
        transport.request<Uint8Array>(RequestPath(API_PATHS.SENDER_AVATAR, { email }), {
            binary: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    research: (email: string, options: RequestScope = {}): Promise<SenderProfileResource> =>
        transport.request<SenderProfileResource>(RequestPath(API_PATHS.SENDER_RESEARCH, { email }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Senders