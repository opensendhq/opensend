import type {
    FollowUpListOptions,
    FollowUpResource,
    FollowUpSet,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { FetchList } from '@/core'
import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const FollowUps = (transport: Transport) => ({
    list: (options: FollowUpListOptions = {}): Promise<Array<FollowUpResource>> =>
        FetchList<FollowUpResource>(transport, API_PATHS.FOLLOW_UPS, options, {
            [QUERY_KEYS.STATUS]: options.status,
            [QUERY_KEYS.THREAD_ID]: options.threadId,
            [QUERY_KEYS.LIMIT]: options.limit
        }),

    set: (body: FollowUpSet, options: RequestScope = {}): Promise<FollowUpResource> =>
        transport.request<FollowUpResource>(API_PATHS.FOLLOW_UPS, {
            method: HTTP_METHODS.POST,
            body: { threadId: body.threadId, remindAt: ToInstant(body.remindAt) },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    cancel: (id: string, options: RequestScope = {}): Promise<FollowUpResource> =>
        transport.request<FollowUpResource>(RequestPath(API_PATHS.FOLLOW_UP, { id }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default FollowUps