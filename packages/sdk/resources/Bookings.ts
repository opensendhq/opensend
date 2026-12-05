import type {
    BookingAnalyticsOptions,
    BookingAnalyticsResource,
    BookingBackgroundOptions,
    BookingListOptions,
    BookingPageCreate,
    BookingPageListOptions,
    BookingPagePatch,
    BookingPageResource,
    BookingReason,
    BookingReschedule,
    BookingResource,
    BookingTimesOptions,
    BookingTimesResource,
    DeletedBookingPageResource,
    Page,
    RawBody,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CropQuery } from '@/resources/images/CropQuery'
import { ImageTimeout } from '@/resources/images/ImageTimeout'

import { CollectAll, FetchList, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const IdList = (ids: Array<string> | undefined): string | undefined =>
    ids?.length ? ids.join(LIST_SEPARATOR) : undefined

const ListQuery = (options: BookingListOptions) => ({
    [QUERY_KEYS.VIEW]: options.view,
    [QUERY_KEYS.PAGE_ID]: options.pageId,
    [QUERY_KEYS.PAGE_IDS]: IdList(options.pageIds),
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.FROM]: ToInstant(options.from),
    [QUERY_KEYS.TO]: ToInstant(options.to)
})

const PageListQuery = (options: BookingPageListOptions) => ({
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.STATUS]: options.status,
    [QUERY_KEYS.SINCE]: ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: ToInstant(options.until),
    [QUERY_KEYS.SORT]: options.sort
})

const AnalyticsQuery = (options: BookingAnalyticsOptions) => ({
    [QUERY_KEYS.PAGE_IDS]: IdList(options.pageIds),
    [QUERY_KEYS.DAYS]: options.days,
    [QUERY_KEYS.MINUTES]: options.minutes,
    [QUERY_KEYS.GRAIN]: options.grain,
    [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes,
    [QUERY_KEYS.SINCE]: ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: ToInstant(options.until)
})

const TimesQuery = (options: BookingTimesOptions) => ({
    [QUERY_KEYS.FROM]: ToInstant(options.from),
    [QUERY_KEYS.TO]: ToInstant(options.to),
    [QUERY_KEYS.DURATION_MINUTES]: options.durationMinutes,
    [QUERY_KEYS.BOOKING_ID]: options.bookingId
})

const Bookings = (transport: Transport) => ({
    listPages: (options: BookingPageListOptions = {}): Promise<Array<BookingPageResource>> =>
        FetchList<BookingPageResource>(transport, API_PATHS.BOOKING_PAGES, options, PageListQuery(options)),

    getPage: (id: string, options: RequestScope = {}): Promise<BookingPageResource> =>
        transport.request<BookingPageResource>(RequestPath(API_PATHS.BOOKING_PAGE, { id }), { signal: options.signal, apiKey: options.apiKey }),

    createPage: (body: BookingPageCreate, options: RequestScope = {}): Promise<BookingPageResource> =>
        transport.request<BookingPageResource>(API_PATHS.BOOKING_PAGES, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    updatePage: (id: string, patch: BookingPagePatch, options: RequestScope = {}): Promise<BookingPageResource> =>
        transport.request<BookingPageResource>(RequestPath(API_PATHS.BOOKING_PAGE, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    uploadBackground: (id: string, data: RawBody, options: BookingBackgroundOptions = {}): Promise<BookingPageResource> =>
        transport.request<BookingPageResource>(RequestPath(API_PATHS.BOOKING_PAGE_BACKGROUND, { id }), {
            method: HTTP_METHODS.PUT,
            query: CropQuery(options.crop),
            raw: data,
            contentType: options.contentType ?? (typeof Blob !== 'undefined' && data instanceof Blob && data.type ? data.type : undefined),
            repeatable: true,
            timeoutMs: ImageTimeout(transport),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removeBackground: (id: string, options: RequestScope = {}): Promise<BookingPageResource> =>
        transport.request<BookingPageResource>(RequestPath(API_PATHS.BOOKING_PAGE_BACKGROUND, { id }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deletePage: (id: string, options: RequestScope = {}): Promise<DeletedBookingPageResource> =>
        transport.request<DeletedBookingPageResource>(RequestPath(API_PATHS.BOOKING_PAGE, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listTimes: (id: string, options: BookingTimesOptions = {}): Promise<BookingTimesResource> =>
        transport.request<BookingTimesResource>(RequestPath(API_PATHS.BOOKING_PAGE_TIMES, { id }), {
            query: TimesQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    list: (options: BookingListOptions = {}): Promise<Page<BookingResource>> =>
        FetchPage<BookingResource>(transport, API_PATHS.BOOKINGS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: BookingListOptions = {}): Promise<Array<BookingResource>> =>
        CollectAll<BookingResource>(transport, API_PATHS.BOOKINGS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: BookingListOptions = {}): AsyncGenerator<BookingResource, void, undefined> =>
        IteratePages<BookingResource>(transport, API_PATHS.BOOKINGS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<BookingResource> =>
        transport.request<BookingResource>(RequestPath(API_PATHS.BOOKING, { id }), { signal: options.signal, apiKey: options.apiKey }),

    approve: (id: string, options: RequestScope = {}): Promise<BookingResource> =>
        transport.request<BookingResource>(RequestPath(API_PATHS.BOOKING_APPROVE, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    decline: (id: string, body: BookingReason = {}, options: RequestScope = {}): Promise<BookingResource> =>
        transport.request<BookingResource>(RequestPath(API_PATHS.BOOKING_DECLINE, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    cancel: (id: string, body: BookingReason = {}, options: RequestScope = {}): Promise<BookingResource> =>
        transport.request<BookingResource>(RequestPath(API_PATHS.BOOKING_CANCEL, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    reschedule: (id: string, body: BookingReschedule, options: RequestScope = {}): Promise<BookingResource> =>
        transport.request<BookingResource>(RequestPath(API_PATHS.BOOKING_RESCHEDULE, { id }), {
            method: HTTP_METHODS.POST,
            body: { start: ToInstant(body.start), reason: body.reason },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    resendEmail: (id: string, options: RequestScope = {}): Promise<BookingResource> =>
        transport.request<BookingResource>(RequestPath(API_PATHS.BOOKING_RESEND, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    analytics: (options: BookingAnalyticsOptions = {}): Promise<BookingAnalyticsResource> =>
        transport.request<BookingAnalyticsResource>(API_PATHS.BOOKINGS_ANALYTICS, {
            query: AnalyticsQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Bookings