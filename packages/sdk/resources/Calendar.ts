import type { CalendarCreate, CalendarDeleteOptions, CalendarEventAnswer, CalendarEventCancel, CalendarEventCreate, CalendarEventDeleteOptions, CalendarEventHiddenResource, CalendarEventPatch, CalendarEventResource, CalendarFeedCreate, CalendarFeedResource, CalendarFreeBusyOptions, CalendarFreeBusyResource, CalendarImportOptions, CalendarImportResource, CalendarListOptions, CalendarLoginCreate, CalendarLoginListOptions, CalendarLoginProfileLinkCreate, CalendarLoginProfileLinkResource, CalendarLoginResource, CalendarMemberResource, CalendarOccurrenceResource, CalendarPatch, CalendarProposalDecline, CalendarRangeOptions, CalendarResource, CalendarSubscriptionCreate, CalendarSubscriptionPatch, CalendarSubscriptionResource, CreatedCalendarLoginResource, DeletedCalendarEventResource, DeletedCalendarFeedResource, DeletedCalendarLoginResource, DeletedCalendarMemberResource, DeletedCalendarResource, DeletedCalendarSubscriptionResource, DeletedTodoResource, ListOptions, MemberAccessSet, Page, RawBody, RequestScope, TodoCreate, TodoListOptions, TodoPatch, TodoResource } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchList, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CONTENT_TYPES, CURSOR_STYLES, HTTP_METHODS, LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'
import { ImageTimeout } from '@/resources/images/ImageTimeout'

const RangeQuery = (options: CalendarRangeOptions) => ({
    [QUERY_KEYS.FROM]: ToInstant(options.from),
    [QUERY_KEYS.TO]: ToInstant(options.to),
    [QUERY_KEYS.TIMEZONE]: options.timezone,
    [QUERY_KEYS.INCLUDE_TEAM]: options.includeTeam === undefined ? undefined : String(options.includeTeam),
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.CALENDAR_IDS]: options.calendarIds?.length ? options.calendarIds.join(LIST_SEPARATOR) : undefined
})

const EventWire = (body: CalendarEventPatch) => ({
    ...body,
    start: ToInstant(body.start),
    end: ToInstant(body.end),
    occurrenceStart: ToInstant(body.occurrenceStart)
})

const CancelWire = (body: CalendarEventCancel) => ({
    ...body,
    occurrenceStart: ToInstant(body.occurrenceStart)
})

const ScopeQuery = (options: CalendarEventDeleteOptions) => ({
    [QUERY_KEYS.SCOPE]: options.scope,
    [QUERY_KEYS.OCCURRENCE_START]: ToInstant(options.occurrenceStart)
})

const FreeBusyQuery = (options: CalendarFreeBusyOptions) => ({
    [QUERY_KEYS.FROM]: ToInstant(options.from),
    [QUERY_KEYS.TO]: ToInstant(options.to),
    [QUERY_KEYS.TIMEZONE]: options.timezone,
    [QUERY_KEYS.EMAILS]: options.emails.join(LIST_SEPARATOR),
    [QUERY_KEYS.DURATION_MINUTES]: options.durationMinutes
})

const TodoQuery = (options: TodoListOptions) => ({
    [QUERY_KEYS.CALENDAR_IDS]: options.calendarIds?.length ? options.calendarIds.join(LIST_SEPARATOR) : undefined,
    [QUERY_KEYS.STATE]: options.state,
    [QUERY_KEYS.DUE_BEFORE]: ToInstant(options.dueBefore),
    [QUERY_KEYS.DUE_AFTER]: ToInstant(options.dueAfter)
})

const TodoMoment = (value: Date | string | null | undefined): string | null | undefined =>
    value instanceof Date ? value.toISOString() : value

const TodoWire = (body: TodoPatch) => ({
    ...body,
    ...(body.start !== undefined ? { start: TodoMoment(body.start) } : {}),
    ...(body.due !== undefined ? { due: TodoMoment(body.due) } : {})
})

const AnswerWire = (body: CalendarEventAnswer) => ({
    ...body,
    ...(body.proposedStart !== undefined ? { proposedStart: ToInstant(body.proposedStart) } : {}),
    ...(body.proposedEnd !== undefined ? { proposedEnd: ToInstant(body.proposedEnd) } : {})
})

const Calendar = (transport: Transport) => ({
    listEvents: (options: CalendarRangeOptions): Promise<Page<CalendarOccurrenceResource>> =>
        FetchPage<CalendarOccurrenceResource>(transport, API_PATHS.CALENDAR_EVENTS, CURSOR_STYLES.CURSOR, options, RangeQuery(options)),

    listAllEvents: (options: CalendarRangeOptions): Promise<Array<CalendarOccurrenceResource>> =>
        CollectAll<CalendarOccurrenceResource>(transport, API_PATHS.CALENDAR_EVENTS, CURSOR_STYLES.CURSOR, options, RangeQuery(options)),

    iterateEvents: (options: CalendarRangeOptions): AsyncGenerator<CalendarOccurrenceResource, void, undefined> =>
        IteratePages<CalendarOccurrenceResource>(transport, API_PATHS.CALENDAR_EVENTS, CURSOR_STYLES.CURSOR, options, RangeQuery(options)),

    getEvent: (id: string, options: RequestScope = {}): Promise<CalendarEventResource> =>
        transport.request<CalendarEventResource>(RequestPath(API_PATHS.CALENDAR_EVENT, { id }), { signal: options.signal, apiKey: options.apiKey }),

    getEventIcs: (id: string, options: RequestScope = {}): Promise<string> =>
        transport.request<string>(RequestPath(API_PATHS.CALENDAR_EVENT_ICS, { id }), {
            accept: CONTENT_TYPES.CALENDAR,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    createEvent: (body: CalendarEventCreate, options: RequestScope = {}): Promise<CalendarEventResource> =>
        transport.request<CalendarEventResource>(API_PATHS.CALENDAR_EVENTS, {
            method: HTTP_METHODS.POST,
            body: EventWire(body),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    updateEvent: (id: string, patch: CalendarEventPatch, options: RequestScope = {}): Promise<CalendarEventResource> =>
        transport.request<CalendarEventResource>(RequestPath(API_PATHS.CALENDAR_EVENT, { id }), {
            method: HTTP_METHODS.PATCH,
            body: EventWire(patch),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteEvent: (id: string, options: CalendarEventDeleteOptions = {}): Promise<DeletedCalendarEventResource> =>
        transport.request<DeletedCalendarEventResource>(RequestPath(API_PATHS.CALENDAR_EVENT, { id }), {
            method: HTTP_METHODS.DELETE,
            query: ScopeQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    cancelEvent: (id: string, body: CalendarEventCancel = {}, options: RequestScope = {}): Promise<CalendarEventResource> =>
        transport.request<CalendarEventResource>(RequestPath(API_PATHS.CALENDAR_EVENT_CANCEL, { id }), {
            method: HTTP_METHODS.POST,
            body: CancelWire(body),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    hideEvent: (id: string, options: RequestScope = {}): Promise<CalendarEventHiddenResource> =>
        transport.request<CalendarEventHiddenResource>(RequestPath(API_PATHS.CALENDAR_EVENT_HIDE, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    unhideEvent: (id: string, options: RequestScope = {}): Promise<CalendarEventHiddenResource> =>
        transport.request<CalendarEventHiddenResource>(RequestPath(API_PATHS.CALENDAR_EVENT_UNHIDE, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    freeBusy: (options: CalendarFreeBusyOptions): Promise<CalendarFreeBusyResource> =>
        transport.request<CalendarFreeBusyResource>(API_PATHS.CALENDAR_FREE_BUSY, {
            query: FreeBusyQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    respondToEvent: (id: string, body: CalendarEventAnswer, options: RequestScope = {}): Promise<CalendarEventResource> =>
        transport.request<CalendarEventResource>(RequestPath(API_PATHS.CALENDAR_EVENT_RESPOND, { id }), {
            method: HTTP_METHODS.POST,
            body: AnswerWire(body),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    declineProposal: (id: string, body: CalendarProposalDecline, options: RequestScope = {}): Promise<CalendarEventResource> =>
        transport.request<CalendarEventResource>(RequestPath(API_PATHS.CALENDAR_EVENT_DECLINE_PROPOSAL, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listCalendars: (options: CalendarListOptions = {}): Promise<Array<CalendarResource>> =>
        FetchList<CalendarResource>(transport, API_PATHS.CALENDAR_CALENDARS, options, { [QUERY_KEYS.KIND]: options.kind }),

    getCalendar: (id: string, options: RequestScope = {}): Promise<CalendarResource> =>
        transport.request<CalendarResource>(RequestPath(API_PATHS.CALENDAR_CALENDAR, { id }), { signal: options.signal, apiKey: options.apiKey }),

    createCalendar: (body: CalendarCreate, options: RequestScope = {}): Promise<CalendarResource> =>
        transport.request<CalendarResource>(API_PATHS.CALENDAR_CALENDARS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    updateCalendar: (id: string, patch: CalendarPatch, options: RequestScope = {}): Promise<CalendarResource> =>
        transport.request<CalendarResource>(RequestPath(API_PATHS.CALENDAR_CALENDAR, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteCalendar: (id: string, options: CalendarDeleteOptions = {}): Promise<DeletedCalendarResource> =>
        transport.request<DeletedCalendarResource>(RequestPath(API_PATHS.CALENDAR_CALENDAR, { id }), {
            method: HTTP_METHODS.DELETE,
            query: { [QUERY_KEYS.NOTIFY_GUESTS]: options.notifyGuests === undefined ? undefined : String(options.notifyGuests) },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setCalendarMember: (id: string, memberId: string, body: MemberAccessSet, options: RequestScope = {}): Promise<CalendarMemberResource> =>
        transport.request<CalendarMemberResource>(RequestPath(API_PATHS.CALENDAR_CALENDAR_MEMBER, { id, memberId }), {
            method: HTTP_METHODS.PUT,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removeCalendarMember: (id: string, memberId: string, options: RequestScope = {}): Promise<DeletedCalendarMemberResource> =>
        transport.request<DeletedCalendarMemberResource>(RequestPath(API_PATHS.CALENDAR_CALENDAR_MEMBER, { id, memberId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listTodos: (options: TodoListOptions = {}): Promise<Page<TodoResource>> =>
        FetchPage<TodoResource>(transport, API_PATHS.CALENDAR_TODOS, CURSOR_STYLES.CURSOR, options, TodoQuery(options)),

    listAllTodos: (options: TodoListOptions = {}): Promise<Array<TodoResource>> =>
        CollectAll<TodoResource>(transport, API_PATHS.CALENDAR_TODOS, CURSOR_STYLES.CURSOR, options, TodoQuery(options)),

    iterateTodos: (options: TodoListOptions = {}): AsyncGenerator<TodoResource, void, undefined> =>
        IteratePages<TodoResource>(transport, API_PATHS.CALENDAR_TODOS, CURSOR_STYLES.CURSOR, options, TodoQuery(options)),

    getTodo: (id: string, options: RequestScope = {}): Promise<TodoResource> =>
        transport.request<TodoResource>(RequestPath(API_PATHS.CALENDAR_TODO, { id }), { signal: options.signal, apiKey: options.apiKey }),

    createTodo: (body: TodoCreate, options: RequestScope = {}): Promise<TodoResource> =>
        transport.request<TodoResource>(API_PATHS.CALENDAR_TODOS, {
            method: HTTP_METHODS.POST,
            body: TodoWire(body),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    updateTodo: (id: string, patch: TodoPatch, options: RequestScope = {}): Promise<TodoResource> =>
        transport.request<TodoResource>(RequestPath(API_PATHS.CALENDAR_TODO, { id }), {
            method: HTTP_METHODS.PATCH,
            body: TodoWire(patch),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteTodo: (id: string, options: RequestScope = {}): Promise<DeletedTodoResource> =>
        transport.request<DeletedTodoResource>(RequestPath(API_PATHS.CALENDAR_TODO, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listCalendarLogins: (options: CalendarLoginListOptions = {}): Promise<Array<CalendarLoginResource>> =>
        FetchList<CalendarLoginResource>(transport, API_PATHS.CALENDAR_LOGINS, options, { [QUERY_KEYS.MEMBER]: options.member }),

    createCalendarLogin: (body: CalendarLoginCreate, options: RequestScope = {}): Promise<CreatedCalendarLoginResource> =>
        transport.request<CreatedCalendarLoginResource>(API_PATHS.CALENDAR_LOGINS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    revokeCalendarLogin: (id: string, options: RequestScope = {}): Promise<DeletedCalendarLoginResource> =>
        transport.request<DeletedCalendarLoginResource>(RequestPath(API_PATHS.CALENDAR_LOGIN, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    createCalendarLoginProfileLink: (body: CalendarLoginProfileLinkCreate, options: RequestScope = {}): Promise<CalendarLoginProfileLinkResource> =>
        transport.request<CalendarLoginProfileLinkResource>(API_PATHS.CALENDAR_LOGIN_PROFILE_LINK, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listFeeds: (options: RequestScope = {}): Promise<Array<CalendarFeedResource>> =>
        FetchList<CalendarFeedResource>(transport, API_PATHS.CALENDAR_FEEDS, options),

    createFeed: (body: CalendarFeedCreate, options: RequestScope = {}): Promise<CalendarFeedResource> =>
        transport.request<CalendarFeedResource>(API_PATHS.CALENDAR_FEEDS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    resetFeed: (id: string, options: RequestScope = {}): Promise<CalendarFeedResource> =>
        transport.request<CalendarFeedResource>(RequestPath(API_PATHS.CALENDAR_FEED_RESET, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteFeed: (id: string, options: RequestScope = {}): Promise<DeletedCalendarFeedResource> =>
        transport.request<DeletedCalendarFeedResource>(RequestPath(API_PATHS.CALENDAR_FEED, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listSubscriptions: (options: RequestScope = {}): Promise<Array<CalendarSubscriptionResource>> =>
        FetchList<CalendarSubscriptionResource>(transport, API_PATHS.CALENDAR_SUBSCRIPTIONS, options),

    createSubscription: (body: CalendarSubscriptionCreate, options: RequestScope = {}): Promise<CalendarSubscriptionResource> =>
        transport.request<CalendarSubscriptionResource>(API_PATHS.CALENDAR_SUBSCRIPTIONS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    updateSubscription: (id: string, patch: CalendarSubscriptionPatch, options: RequestScope = {}): Promise<CalendarSubscriptionResource> =>
        transport.request<CalendarSubscriptionResource>(RequestPath(API_PATHS.CALENDAR_SUBSCRIPTION, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    refreshSubscription: (id: string, options: RequestScope = {}): Promise<CalendarSubscriptionResource> =>
        transport.request<CalendarSubscriptionResource>(RequestPath(API_PATHS.CALENDAR_SUBSCRIPTION_REFRESH, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteSubscription: (id: string, options: RequestScope = {}): Promise<DeletedCalendarSubscriptionResource> =>
        transport.request<DeletedCalendarSubscriptionResource>(RequestPath(API_PATHS.CALENDAR_SUBSCRIPTION, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    importIcs: (data: RawBody, options: CalendarImportOptions = {}): Promise<CalendarImportResource> =>
        transport.request<CalendarImportResource>(API_PATHS.CALENDAR_IMPORTS, {
            method: HTTP_METHODS.POST,
            query: { [QUERY_KEYS.FILENAME]: options.filename, [QUERY_KEYS.CALENDAR_ID]: options.calendarId },
            raw: data,
            contentType: CONTENT_TYPES.CALENDAR,
            timeoutMs: ImageTimeout(transport),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listImports: (options: ListOptions = {}): Promise<Page<CalendarImportResource>> =>
        FetchPage<CalendarImportResource>(transport, API_PATHS.CALENDAR_IMPORTS, CURSOR_STYLES.CURSOR, options),

    listAllImports: (options: ListOptions = {}): Promise<Array<CalendarImportResource>> =>
        CollectAll<CalendarImportResource>(transport, API_PATHS.CALENDAR_IMPORTS, CURSOR_STYLES.CURSOR, options),

    iterateImports: (options: ListOptions = {}): AsyncGenerator<CalendarImportResource, void, undefined> =>
        IteratePages<CalendarImportResource>(transport, API_PATHS.CALENDAR_IMPORTS, CURSOR_STYLES.CURSOR, options),

    getImport: (id: string, options: RequestScope = {}): Promise<CalendarImportResource> =>
        transport.request<CalendarImportResource>(RequestPath(API_PATHS.CALENDAR_IMPORT, { id }), { signal: options.signal, apiKey: options.apiKey }),

    undoImport: (id: string, options: RequestScope = {}): Promise<CalendarImportResource> =>
        transport.request<CalendarImportResource>(RequestPath(API_PATHS.CALENDAR_IMPORT_UNDO, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Calendar