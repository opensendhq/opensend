import type { Page, TrafficEventResource, TrafficListOptions } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'

import { CURSOR_STYLES, LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const ListQuery = (options: TrafficListOptions) => ({
    [QUERY_KEYS.DOMAIN_ID]: options.domainId,
    [QUERY_KEYS.DIRECTION]: options.direction,
    [QUERY_KEYS.OUTCOME]: options.outcomes?.length ? options.outcomes.join(LIST_SEPARATOR) : undefined,
    [QUERY_KEYS.ADDRESS]: options.address,
    [QUERY_KEYS.RECIPIENT]: options.recipient,
    [QUERY_KEYS.SINCE]: options.since === undefined ? undefined : ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: options.until === undefined ? undefined : ToInstant(options.until)
})

const Traffic = (transport: Transport) => ({
    list: (options: TrafficListOptions = {}): Promise<Page<TrafficEventResource>> =>
        FetchPage<TrafficEventResource>(transport, API_PATHS.TRAFFIC, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: TrafficListOptions = {}): Promise<Array<TrafficEventResource>> =>
        CollectAll<TrafficEventResource>(transport, API_PATHS.TRAFFIC, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: TrafficListOptions = {}): AsyncGenerator<TrafficEventResource, void, undefined> =>
        IteratePages<TrafficEventResource>(transport, API_PATHS.TRAFFIC, CURSOR_STYLES.CURSOR, options, ListQuery(options))
})

export default Traffic