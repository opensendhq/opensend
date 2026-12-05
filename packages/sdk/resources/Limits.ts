import type { LimitsResource, RequestScope } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

const Limits = (transport: Transport) => ({
    get: (options: RequestScope = {}): Promise<LimitsResource> =>
        transport.request<LimitsResource>(API_PATHS.LIMITS, { signal: options.signal, apiKey: options.apiKey })
})

export default Limits