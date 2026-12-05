import type { RequestScope, SupportRequestInput, SupportRequestResource } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { HTTP_METHODS } from '@/data/runtime'

const Support = (transport: Transport) => ({
    send: (body: SupportRequestInput, options: RequestScope = {}): Promise<SupportRequestResource> =>
        transport.request<SupportRequestResource>(API_PATHS.SUPPORT, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Support