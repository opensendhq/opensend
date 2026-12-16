import type {
    MailboxInsightsOptions,
    MailboxInsightsResource,
    SendingAnalyticsOptions,
    SendingAnalyticsResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const MailboxQuery = (options: MailboxInsightsOptions) => ({
    [QUERY_KEYS.FROM]: options.from === undefined ? undefined : ToInstant(options.from),
    [QUERY_KEYS.TO]: options.to === undefined ? undefined : ToInstant(options.to),
    [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes,
    [QUERY_KEYS.GRAIN]: options.grain,
    [QUERY_KEYS.ADDRESS]: options.address
})

const SendingQuery = (options: SendingAnalyticsOptions) => ({
    [QUERY_KEYS.DAYS]: options.days,
    [QUERY_KEYS.MINUTES]: options.minutes,
    [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes,
    [QUERY_KEYS.GRAIN]: options.grain,
    [QUERY_KEYS.ADDRESS]: options.address,
    [QUERY_KEYS.SINCE]: options.since === undefined ? undefined : ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: options.until === undefined ? undefined : ToInstant(options.until),
    [QUERY_KEYS.RECIPIENT]: options.recipient,
    [QUERY_KEYS.TAG]: options.tag,
    [QUERY_KEYS.TAGS]: Array.isArray(options.tags) ? options.tags.join(LIST_SEPARATOR) : options.tags,
    [QUERY_KEYS.TIME_ZONE]: options.timeZone
})

const Analytics = (transport: Transport) => ({
    mailbox: (options: MailboxInsightsOptions = {}): Promise<MailboxInsightsResource> =>
        transport.request<MailboxInsightsResource>(API_PATHS.ANALYTICS_MAILBOX, {
            query: MailboxQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    sending: (options: SendingAnalyticsOptions = {}): Promise<SendingAnalyticsResource> =>
        transport.request<SendingAnalyticsResource>(API_PATHS.ANALYTICS_SENDING, {
            query: SendingQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Analytics