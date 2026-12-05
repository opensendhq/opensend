import type {
    Page,
    RequestScope,
    TrackingClickResource,
    TrackingHitOptions,
    TrackingListOptions,
    TrackingOpenResource,
    TrackingResource,
    TrackingStatsOptions,
    TrackingStatsResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const Flag = (value: boolean | undefined): string | undefined => value === undefined ? undefined : String(value)

const HitQuery = (options: TrackingHitOptions) => ({
    [QUERY_KEYS.INCLUDE_MACHINE]: Flag(options.includeMachine),
    [QUERY_KEYS.ADDRESS]: options.address
})

const ListQuery = (options: TrackingListOptions) => ({
    [QUERY_KEYS.OPENED]: Flag(options.opened),
    [QUERY_KEYS.CLICKED]: Flag(options.clicked),
    [QUERY_KEYS.DAYS]: options.days,
    [QUERY_KEYS.MINUTES]: options.minutes,
    [QUERY_KEYS.SINCE]: ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: ToInstant(options.until),
    [QUERY_KEYS.GRAIN]: options.grain,
    [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes,
    [QUERY_KEYS.ADDRESS]: options.address
})

const Tracking = (transport: Transport) => ({
    list: (options: TrackingListOptions = {}): Promise<Page<TrackingResource>> =>
        FetchPage<TrackingResource>(transport, API_PATHS.TRACKING, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: TrackingListOptions = {}): Promise<Array<TrackingResource>> =>
        CollectAll<TrackingResource>(transport, API_PATHS.TRACKING, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: TrackingListOptions = {}): AsyncGenerator<TrackingResource, void, undefined> =>
        IteratePages<TrackingResource>(transport, API_PATHS.TRACKING, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    getStats: (options: TrackingStatsOptions = {}): Promise<TrackingStatsResource> =>
        transport.request<TrackingStatsResource>(API_PATHS.TRACKING_STATS, {
            query: {
                [QUERY_KEYS.DAYS]: options.days,
                [QUERY_KEYS.MINUTES]: options.minutes,
                [QUERY_KEYS.SINCE]: ToInstant(options.since),
                [QUERY_KEYS.UNTIL]: ToInstant(options.until),
                [QUERY_KEYS.GRAIN]: options.grain,
                [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes,
                [QUERY_KEYS.ADDRESS]: options.address
            },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    get: (id: string, options: RequestScope = {}): Promise<TrackingResource> =>
        transport.request<TrackingResource>(RequestPath(API_PATHS.TRACKED, { id }), { signal: options.signal, apiKey: options.apiKey }),

    listOpens: (id: string, options: TrackingHitOptions = {}): Promise<Page<TrackingOpenResource>> =>
        FetchPage<TrackingOpenResource>(transport, RequestPath(API_PATHS.TRACKED_OPENS, { id }), CURSOR_STYLES.CURSOR, options, HitQuery(options)),

    listAllOpens: (id: string, options: TrackingHitOptions = {}): Promise<Array<TrackingOpenResource>> =>
        CollectAll<TrackingOpenResource>(transport, RequestPath(API_PATHS.TRACKED_OPENS, { id }), CURSOR_STYLES.CURSOR, options, HitQuery(options)),

    iterateOpens: (id: string, options: TrackingHitOptions = {}): AsyncGenerator<TrackingOpenResource, void, undefined> =>
        IteratePages<TrackingOpenResource>(transport, RequestPath(API_PATHS.TRACKED_OPENS, { id }), CURSOR_STYLES.CURSOR, options, HitQuery(options)),

    listClicks: (id: string, options: TrackingHitOptions = {}): Promise<Page<TrackingClickResource>> =>
        FetchPage<TrackingClickResource>(transport, RequestPath(API_PATHS.TRACKED_CLICKS, { id }), CURSOR_STYLES.CURSOR, options, HitQuery(options)),

    listAllClicks: (id: string, options: TrackingHitOptions = {}): Promise<Array<TrackingClickResource>> =>
        CollectAll<TrackingClickResource>(transport, RequestPath(API_PATHS.TRACKED_CLICKS, { id }), CURSOR_STYLES.CURSOR, options, HitQuery(options)),

    iterateClicks: (id: string, options: TrackingHitOptions = {}): AsyncGenerator<TrackingClickResource, void, undefined> =>
        IteratePages<TrackingClickResource>(transport, RequestPath(API_PATHS.TRACKED_CLICKS, { id }), CURSOR_STYLES.CURSOR, options, HitQuery(options))
})

export default Tracking