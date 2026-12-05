import type {
    AttachmentResource,
    DataEnvelope,
    CalendarEventResource,
    DeletedSenderCategoryResource,
    DeletedThreadCommentResource,
    DeletedThreadNoteResource,
    DeletedThreadResource,
    FileLinkResource,
    InboxCategory,
    MailboxCountsResource,
    MailboxMessageResource,
    MessageFileLinkListOptions,
    MessageWaitResource,
    MutedThreadResource,
    Page,
    ReplySuggestionsResource,
    RequestScope,
    RestoredThreadResource,
    SenderCategoryResource,
    SnoozedThreadResource,
    ThreadAiSummaryResource,
    ThreadAssignmentResource,
    ThreadAutomationRunResource,
    ThreadCommentCreate,
    ThreadCommentResource,
    ThreadCountsOptions,
    ThreadDeliveryOptions,
    ThreadDeliveryResource,
    ThreadListOptions,
    ThreadNoteCreate,
    ThreadNoteResource,
    ThreadNoteUpdate,
    ThreadPatch,
    ThreadReplyingResource,
    ThreadResource,
    ThreadSummaryResource,
    ThreadTeamResource,
    ThreadTrackingOptions,
    ThreadWaitOptions,
    TrackingResource,
    TrashedThreadResource,
    UnsubscribeResultResource,
    UpdatedThreadResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchList, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, LIST_SEPARATOR, QUERY_KEYS, THREAD_WAIT } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'
import { ImageTimeout } from '@/resources/images/ImageTimeout'

const ListQuery = (options: ThreadListOptions) => ({
    [QUERY_KEYS.FOLDER]: options.folder,
    [QUERY_KEYS.QUERY]: options.query,
    [QUERY_KEYS.LABEL_IDS]: Array.isArray(options.labelIds) ? options.labelIds.join(LIST_SEPARATOR) : options.labelIds,
    [QUERY_KEYS.SORT]: options.sort,
    [QUERY_KEYS.DATE_FROM]: options.dateFrom === undefined ? undefined : ToInstant(options.dateFrom),
    [QUERY_KEYS.DATE_TO]: options.dateTo === undefined ? undefined : ToInstant(options.dateTo),
    [QUERY_KEYS.FROM_CONTACTS]: options.fromContacts === undefined ? undefined : String(options.fromContacts),
    [QUERY_KEYS.SEMANTIC]: options.semantic === undefined ? undefined : String(options.semantic),
    [QUERY_KEYS.CATEGORY]: options.category,
    [QUERY_KEYS.ADDRESS]: options.address
})

const FileLinkQuery = (options: MessageFileLinkListOptions) => ({
    [QUERY_KEYS.INCLUDE_REVOKED]: options.includeRevoked === undefined ? undefined : String(options.includeRevoked)
})

const WaitQuery = (options: ThreadWaitOptions) => ({
    [QUERY_KEYS.ADDRESS]: options.address,
    [QUERY_KEYS.FROM]: options.from,
    [QUERY_KEYS.SUBJECT]: options.subject,
    [QUERY_KEYS.SINCE]: options.since === undefined ? undefined : ToInstant(options.since),
    [QUERY_KEYS.TIMEOUT]: options.timeout
})

const WaitDeadlineMs = (timeout: number | undefined): number =>
    ((timeout ?? THREAD_WAIT.DEFAULT_TIMEOUT_SECONDS) + THREAD_WAIT.DEADLINE_MARGIN_SECONDS) * 1000

const Threads = (transport: Transport) => ({
    list: (options: ThreadListOptions = {}): Promise<Page<ThreadSummaryResource>> =>
        FetchPage<ThreadSummaryResource>(transport, API_PATHS.THREADS, CURSOR_STYLES.PAGE_TOKEN, options, ListQuery(options)),

    listAll: (options: ThreadListOptions = {}): Promise<Array<ThreadSummaryResource>> =>
        CollectAll<ThreadSummaryResource>(transport, API_PATHS.THREADS, CURSOR_STYLES.PAGE_TOKEN, options, ListQuery(options)),

    iterate: (options: ThreadListOptions = {}): AsyncGenerator<ThreadSummaryResource, void, undefined> =>
        IteratePages<ThreadSummaryResource>(transport, API_PATHS.THREADS, CURSOR_STYLES.PAGE_TOKEN, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<ThreadResource> =>
        transport.request<ThreadResource>(RequestPath(API_PATHS.THREAD, { id }), { signal: options.signal, apiKey: options.apiKey }),

    update: (id: string, patch: ThreadPatch, options: RequestScope = {}): Promise<UpdatedThreadResource> =>
        transport.request<UpdatedThreadResource>(RequestPath(API_PATHS.THREAD, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    trash: (id: string, options: RequestScope = {}): Promise<TrashedThreadResource> =>
        transport.request<TrashedThreadResource>(RequestPath(API_PATHS.THREAD_TRASH, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    snooze: (id: string, wakeAt: Date | string, options: RequestScope = {}): Promise<SnoozedThreadResource> =>
        transport.request<SnoozedThreadResource>(RequestPath(API_PATHS.THREAD_SNOOZE, { id }), {
            method: HTTP_METHODS.POST,
            body: { wakeAt: ToInstant(wakeAt) },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    unsnooze: (id: string, options: RequestScope = {}): Promise<SnoozedThreadResource> =>
        transport.request<SnoozedThreadResource>(RequestPath(API_PATHS.THREAD_UNSNOOZE, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    mute: (id: string, options: RequestScope = {}): Promise<MutedThreadResource> =>
        transport.request<MutedThreadResource>(RequestPath(API_PATHS.THREAD_MUTE, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    unmute: (id: string, options: RequestScope = {}): Promise<MutedThreadResource> =>
        transport.request<MutedThreadResource>(RequestPath(API_PATHS.THREAD_UNMUTE, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listMessages: (id: string, options: RequestScope = {}): Promise<Array<MailboxMessageResource>> =>
        FetchList<MailboxMessageResource>(transport, RequestPath(API_PATHS.THREAD_MESSAGES, { id }), options),

    getMessage: (id: string, messageId: string, options: RequestScope = {}): Promise<MailboxMessageResource> =>
        transport.request<MailboxMessageResource>(RequestPath(API_PATHS.THREAD_MESSAGE, { id, messageId }), { signal: options.signal, apiKey: options.apiKey }),

    getRawMessage: (id: string, messageId: string, options: RequestScope = {}): Promise<Uint8Array> =>
        transport.request<Uint8Array>(RequestPath(API_PATHS.THREAD_MESSAGE_RAW, { id, messageId }), {
            binary: true,
            timeoutMs: ImageTimeout(transport),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listAttachments: (id: string, messageId: string, options: RequestScope = {}): Promise<Array<AttachmentResource>> =>
        FetchList<AttachmentResource>(transport, RequestPath(API_PATHS.THREAD_MESSAGE_ATTACHMENTS, { id, messageId }), options),

    listFileLinks: (id: string, messageId: string, options: MessageFileLinkListOptions = {}): Promise<Page<FileLinkResource>> =>
        FetchPage<FileLinkResource>(transport, RequestPath(API_PATHS.THREAD_MESSAGE_FILE_LINKS, { id, messageId }), CURSOR_STYLES.CURSOR, options, FileLinkQuery(options)),

    listAllFileLinks: (id: string, messageId: string, options: MessageFileLinkListOptions = {}): Promise<Array<FileLinkResource>> =>
        CollectAll<FileLinkResource>(transport, RequestPath(API_PATHS.THREAD_MESSAGE_FILE_LINKS, { id, messageId }), CURSOR_STYLES.CURSOR, options, FileLinkQuery(options)),

    iterateFileLinks: (id: string, messageId: string, options: MessageFileLinkListOptions = {}): AsyncGenerator<FileLinkResource, void, undefined> =>
        IteratePages<FileLinkResource>(transport, RequestPath(API_PATHS.THREAD_MESSAGE_FILE_LINKS, { id, messageId }), CURSOR_STYLES.CURSOR, options, FileLinkQuery(options)),

    listTracking: (id: string, options: ThreadTrackingOptions = {}): Promise<Array<TrackingResource>> =>
        FetchList<TrackingResource>(transport, RequestPath(API_PATHS.THREAD_TRACKING, { id }), options, { [QUERY_KEYS.ADDRESS]: options.address }),

    getDelivery: (id: string, options: ThreadDeliveryOptions = {}): Promise<ThreadDeliveryResource> =>
        transport.request<ThreadDeliveryResource>(RequestPath(API_PATHS.THREAD_DELIVERY, { id }), {
            query: { [QUERY_KEYS.ADDRESS]: options.address },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listAutomations: (id: string, options: RequestScope = {}): Promise<Array<ThreadAutomationRunResource>> =>
        FetchList<ThreadAutomationRunResource>(transport, RequestPath(API_PATHS.THREAD_AUTOMATIONS, { id }), options),

    getEvent: (id: string, options: RequestScope = {}): Promise<CalendarEventResource> =>
        transport.request<CalendarEventResource>(RequestPath(API_PATHS.THREAD_EVENT, { id }), { signal: options.signal, apiKey: options.apiKey }),

    listNotes: (id: string, options: RequestScope = {}): Promise<Array<ThreadNoteResource>> =>
        FetchList<ThreadNoteResource>(transport, RequestPath(API_PATHS.THREAD_NOTES, { id }), options),

    createNote: (id: string, body: ThreadNoteCreate, options: RequestScope = {}): Promise<ThreadNoteResource> =>
        transport.request<ThreadNoteResource>(RequestPath(API_PATHS.THREAD_NOTES, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    updateNote: (id: string, noteId: string, patch: ThreadNoteUpdate, options: RequestScope = {}): Promise<ThreadNoteResource> =>
        transport.request<ThreadNoteResource>(RequestPath(API_PATHS.THREAD_NOTE, { id, noteId }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteNote: (id: string, noteId: string, options: RequestScope = {}): Promise<DeletedThreadNoteResource> =>
        transport.request<DeletedThreadNoteResource>(RequestPath(API_PATHS.THREAD_NOTE, { id, noteId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    reorderNotes: (id: string, ids: Array<string>, options: RequestScope = {}): Promise<Array<ThreadNoteResource>> =>
        transport.request<DataEnvelope<ThreadNoteResource>>(RequestPath(API_PATHS.THREAD_NOTES_REORDER, { id }), {
            method: HTTP_METHODS.POST,
            body: { ids },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }).then(payload => payload?.data ?? []),

    counts: (options: ThreadCountsOptions = {}): Promise<MailboxCountsResource> =>
        transport.request<MailboxCountsResource>(API_PATHS.THREADS_COUNTS, {
            query: {
                [QUERY_KEYS.ADDRESS]: options.address,
                [QUERY_KEYS.HIDE_LABELLED]: options.hideLabelled === undefined ? undefined : String(options.hideLabelled)
            },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    waitForEmail: (options: ThreadWaitOptions = {}): Promise<MessageWaitResource> =>
        transport.request<MessageWaitResource>(API_PATHS.THREADS_WAIT, {
            query: WaitQuery(options),
            timeoutMs: WaitDeadlineMs(options.timeout),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    summary: (id: string, options: RequestScope = {}): Promise<ThreadAiSummaryResource> =>
        transport.request<ThreadAiSummaryResource>(RequestPath(API_PATHS.THREAD_SUMMARY, { id }), { signal: options.signal, apiKey: options.apiKey }),

    replySuggestions: (id: string, options: RequestScope = {}): Promise<ReplySuggestionsResource> =>
        transport.request<ReplySuggestionsResource>(RequestPath(API_PATHS.THREAD_REPLY_SUGGESTIONS, { id }), { signal: options.signal, apiKey: options.apiKey }),

    restore: (id: string, options: RequestScope = {}): Promise<RestoredThreadResource> =>
        transport.request<RestoredThreadResource>(RequestPath(API_PATHS.THREAD_RESTORE, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedThreadResource> =>
        transport.request<DeletedThreadResource>(RequestPath(API_PATHS.THREAD, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    unsubscribe: (id: string, options: RequestScope = {}): Promise<UnsubscribeResultResource> =>
        transport.request<UnsubscribeResultResource>(RequestPath(API_PATHS.THREAD_UNSUBSCRIBE, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listSenderCategories: (options: RequestScope = {}): Promise<Array<SenderCategoryResource>> =>
        FetchList<SenderCategoryResource>(transport, API_PATHS.SENDER_CATEGORIES, options),

    setSenderCategory: (email: string, category: InboxCategory, options: RequestScope = {}): Promise<SenderCategoryResource> =>
        transport.request<SenderCategoryResource>(RequestPath(API_PATHS.SENDER_CATEGORY, { email }), {
            method: HTTP_METHODS.PUT,
            body: { category },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    clearSenderCategory: (email: string, options: RequestScope = {}): Promise<DeletedSenderCategoryResource> =>
        transport.request<DeletedSenderCategoryResource>(RequestPath(API_PATHS.SENDER_CATEGORY, { email }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getTeam: (id: string, options: RequestScope = {}): Promise<ThreadTeamResource> =>
        transport.request<ThreadTeamResource>(RequestPath(API_PATHS.THREAD_TEAM, { id }), { signal: options.signal, apiKey: options.apiKey }),

    assign: (id: string, assigneeId: string, options: RequestScope = {}): Promise<ThreadAssignmentResource> =>
        transport.request<ThreadAssignmentResource>(RequestPath(API_PATHS.THREAD_ASSIGNEE, { id }), {
            method: HTTP_METHODS.PUT,
            body: { assigneeId },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    unassign: (id: string, options: RequestScope = {}): Promise<ThreadAssignmentResource> =>
        transport.request<ThreadAssignmentResource>(RequestPath(API_PATHS.THREAD_ASSIGNEE, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setReplying: (id: string, options: RequestScope = {}): Promise<ThreadReplyingResource> =>
        transport.request<ThreadReplyingResource>(RequestPath(API_PATHS.THREAD_REPLYING, { id }), {
            method: HTTP_METHODS.PUT,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    clearReplying: (id: string, options: RequestScope = {}): Promise<ThreadReplyingResource> =>
        transport.request<ThreadReplyingResource>(RequestPath(API_PATHS.THREAD_REPLYING, { id }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    markDone: (id: string, options: RequestScope = {}): Promise<ThreadAssignmentResource> =>
        transport.request<ThreadAssignmentResource>(RequestPath(API_PATHS.THREAD_DONE, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    reopen: (id: string, options: RequestScope = {}): Promise<ThreadAssignmentResource> =>
        transport.request<ThreadAssignmentResource>(RequestPath(API_PATHS.THREAD_REOPEN, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listComments: (id: string, options: RequestScope = {}): Promise<Array<ThreadCommentResource>> =>
        FetchList<ThreadCommentResource>(transport, RequestPath(API_PATHS.THREAD_COMMENTS, { id }), options),

    createComment: (id: string, body: ThreadCommentCreate, options: RequestScope = {}): Promise<ThreadCommentResource> =>
        transport.request<ThreadCommentResource>(RequestPath(API_PATHS.THREAD_COMMENTS, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    updateComment: (id: string, commentId: string, body: ThreadCommentCreate, options: RequestScope = {}): Promise<ThreadCommentResource> =>
        transport.request<ThreadCommentResource>(RequestPath(API_PATHS.THREAD_COMMENT, { id, commentId }), {
            method: HTTP_METHODS.PATCH,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteComment: (id: string, commentId: string, options: RequestScope = {}): Promise<DeletedThreadCommentResource> =>
        transport.request<DeletedThreadCommentResource>(RequestPath(API_PATHS.THREAD_COMMENT, { id, commentId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Threads