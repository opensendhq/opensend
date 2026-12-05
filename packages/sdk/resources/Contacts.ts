import type {
    ContactActivityOptions,
    ContactActivityResource,
    ContactAddressBookMemberResource,
    ContactAddressBookResource,
    ContactAudiencesSet,
    ContactBatchDeleteResource,
    ContactBirthdayOptions,
    ContactBirthdayResource,
    ContactBlockResource,
    ContactCardCreate,
    ContactCardDuplicateListResource,
    ContactCardListOptions,
    ContactCardMerge,
    ContactCardPatch,
    ContactCardResource,
    ContactCreate,
    ContactDetailResource,
    ContactEventListOptions,
    ContactEventResource,
    ContactImportResource,
    ContactListOptions,
    ContactPatch,
    ContactPhotoOptions,
    ContactResource,
    ContactSave,
    ContactThreadListOptions,
    ContactThreadResource,
    DeletedContactAddressBookMemberResource,
    DeletedContactCardResource,
    DeletedContactResource,
    ItemImportUploadOptions,
    ListOptions,
    MemberAccessSet,
    Page,
    PeoplePage,
    PersonListOptions,
    PersonResource,
    RawBody,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CropQuery } from '@/resources/images/CropQuery'
import { ImageTimeout } from '@/resources/images/ImageTimeout'

import { CollectAll, FetchList, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CONTENT_TYPES, CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const ListQuery = (options: ContactListOptions) => ({
    [QUERY_KEYS.SOURCE]: options.source,
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.AUDIENCE_ID]: options.audienceId
})

const CardQuery = (options: ContactCardListOptions) => ({
    [QUERY_KEYS.EMAIL]: options.email,
    [QUERY_KEYS.WITHOUT_EMAIL]: options.withoutEmail === undefined ? undefined : String(options.withoutEmail),
    [QUERY_KEYS.KIND]: options.kind,
    [QUERY_KEYS.GROUP_ID]: options.groupId,
    [QUERY_KEYS.ADDRESS_BOOK]: options.addressBook
})

const BirthdayQuery = (options: ContactBirthdayOptions) => ({
    [QUERY_KEYS.FROM]: ToInstant(options.from),
    [QUERY_KEYS.TO]: ToInstant(options.to),
    [QUERY_KEYS.TIMEZONE]: options.timezone
})

const PeopleQuery = (options: PersonListOptions) => ({
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.EMAIL]: options.email,
    [QUERY_KEYS.SORT]: options.sort,
    [QUERY_KEYS.BLOCKED]: options.blocked === undefined ? undefined : String(options.blocked)
})

const ThreadQuery = (options: ContactThreadListOptions) => ({
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.SORT]: options.sort
})

const ActivityQuery = (options: ContactActivityOptions) => ({
    [QUERY_KEYS.MINUTES]: options.minutes,
    [QUERY_KEYS.GRAIN]: options.grain,
    [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes,
    [QUERY_KEYS.FROM]: ToInstant(options.from),
    [QUERY_KEYS.TO]: ToInstant(options.to)
})

const EventQuery = (options: ContactEventListOptions) => ({
    [QUERY_KEYS.NAME]: options.name
})

const PhotoType = (data: RawBody, options: ContactPhotoOptions): string | undefined => {
    if (options.contentType) return options.contentType

    return typeof Blob !== 'undefined' && data instanceof Blob && data.type ? data.type : undefined
}

const Contacts = (transport: Transport) => ({
    list: (options: ContactListOptions = {}): Promise<Page<ContactResource>> =>
        FetchPage<ContactResource>(transport, API_PATHS.CONTACTS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: ContactListOptions = {}): Promise<Array<ContactResource>> =>
        CollectAll<ContactResource>(transport, API_PATHS.CONTACTS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: ContactListOptions = {}): AsyncGenerator<ContactResource, void, undefined> =>
        IteratePages<ContactResource>(transport, API_PATHS.CONTACTS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    get: (email: string, options: RequestScope = {}): Promise<ContactDetailResource> =>
        transport.request<ContactDetailResource>(RequestPath(API_PATHS.CONTACT, { email }), { signal: options.signal, apiKey: options.apiKey }),

    create: (body: ContactCreate, options: RequestScope = {}): Promise<ContactDetailResource> =>
        transport.request<ContactDetailResource>(API_PATHS.CONTACTS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (email: string, patch: ContactPatch, options: RequestScope = {}): Promise<ContactDetailResource> =>
        transport.request<ContactDetailResource>(RequestPath(API_PATHS.CONTACT, { email }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (email: string, options: RequestScope = {}): Promise<DeletedContactResource> =>
        transport.request<DeletedContactResource>(RequestPath(API_PATHS.CONTACT, { email }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setAudiences: (email: string, body: ContactAudiencesSet, options: RequestScope = {}): Promise<ContactDetailResource> =>
        transport.request<ContactDetailResource>(RequestPath(API_PATHS.CONTACT_AUDIENCES, { email }), {
            method: HTTP_METHODS.PUT,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listPeople: async (options: PersonListOptions = {}): Promise<PeoplePage> => {
        const payload = await transport.request<Record<string, unknown> | undefined>(API_PATHS.CONTACTS_PEOPLE, {
            query: {
                ...PeopleQuery(options),
                [QUERY_KEYS.LIMIT]: options.limit,
                [CURSOR_STYLES.CURSOR.PARAM]: options.cursor
            },
            signal: options.signal,
            apiKey: options.apiKey
        })

        const next = payload?.[CURSOR_STYLES.CURSOR.FIELD]
        const nextCursor = typeof next === 'string' && next.length > 0 ? next : null

        return {
            items: (Array.isArray(payload?.data) ? payload.data : []) as Array<PersonResource>,
            hasMore: typeof payload?.hasMore === 'boolean' ? payload.hasMore : nextCursor !== null,
            nextCursor,
            seen: payload?.seen === true
        }
    },

    listAllPeople: (options: PersonListOptions = {}): Promise<Array<PersonResource>> =>
        CollectAll<PersonResource>(transport, API_PATHS.CONTACTS_PEOPLE, CURSOR_STYLES.CURSOR, options, PeopleQuery(options)),

    iteratePeople: (options: PersonListOptions = {}): AsyncGenerator<PersonResource, void, undefined> =>
        IteratePages<PersonResource>(transport, API_PATHS.CONTACTS_PEOPLE, CURSOR_STYLES.CURSOR, options, PeopleQuery(options)),

    save: (email: string, body: ContactSave = {}, options: RequestScope = {}): Promise<ContactDetailResource> =>
        transport.request<ContactDetailResource>(RequestPath(API_PATHS.CONTACT, { email }), {
            method: HTTP_METHODS.PUT,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteMany: (emails: Array<string>, options: RequestScope = {}): Promise<ContactBatchDeleteResource> =>
        transport.request<ContactBatchDeleteResource>(API_PATHS.CONTACTS_BATCH_DELETE, {
            method: HTTP_METHODS.POST,
            body: { emails },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setPhoto: (email: string, data: RawBody, options: ContactPhotoOptions = {}): Promise<ContactDetailResource> =>
        transport.request<ContactDetailResource>(RequestPath(API_PATHS.CONTACT_PHOTO, { email }), {
            method: HTTP_METHODS.PUT,
            query: CropQuery(options.crop),
            raw: data,
            contentType: PhotoType(data, options),
            repeatable: true,
            timeoutMs: ImageTimeout(transport),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removePhoto: (email: string, options: RequestScope = {}): Promise<ContactDetailResource> =>
        transport.request<ContactDetailResource>(RequestPath(API_PATHS.CONTACT_PHOTO, { email }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    block: (email: string, options: RequestScope = {}): Promise<ContactBlockResource> =>
        transport.request<ContactBlockResource>(RequestPath(API_PATHS.CONTACT_BLOCK, { email }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    unblock: (email: string, options: RequestScope = {}): Promise<ContactBlockResource> =>
        transport.request<ContactBlockResource>(RequestPath(API_PATHS.CONTACT_BLOCK, { email }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listThreads: (email: string, options: ContactThreadListOptions = {}): Promise<Page<ContactThreadResource>> =>
        FetchPage<ContactThreadResource>(transport, RequestPath(API_PATHS.CONTACT_THREADS, { email }), CURSOR_STYLES.CURSOR, options, ThreadQuery(options)),

    listAllThreads: (email: string, options: ContactThreadListOptions = {}): Promise<Array<ContactThreadResource>> =>
        CollectAll<ContactThreadResource>(transport, RequestPath(API_PATHS.CONTACT_THREADS, { email }), CURSOR_STYLES.CURSOR, options, ThreadQuery(options)),

    iterateThreads: (email: string, options: ContactThreadListOptions = {}): AsyncGenerator<ContactThreadResource, void, undefined> =>
        IteratePages<ContactThreadResource>(transport, RequestPath(API_PATHS.CONTACT_THREADS, { email }), CURSOR_STYLES.CURSOR, options, ThreadQuery(options)),

    activity: (email: string, options: ContactActivityOptions = {}): Promise<ContactActivityResource> =>
        transport.request<ContactActivityResource>(RequestPath(API_PATHS.CONTACT_ACTIVITY, { email }), {
            query: ActivityQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listEvents: (email: string, options: ContactEventListOptions = {}): Promise<Page<ContactEventResource>> =>
        FetchPage<ContactEventResource>(transport, RequestPath(API_PATHS.CONTACT_EVENTS, { email }), CURSOR_STYLES.CURSOR, options, EventQuery(options)),

    listAllEvents: (email: string, options: ContactEventListOptions = {}): Promise<Array<ContactEventResource>> =>
        CollectAll<ContactEventResource>(transport, RequestPath(API_PATHS.CONTACT_EVENTS, { email }), CURSOR_STYLES.CURSOR, options, EventQuery(options)),

    iterateEvents: (email: string, options: ContactEventListOptions = {}): AsyncGenerator<ContactEventResource, void, undefined> =>
        IteratePages<ContactEventResource>(transport, RequestPath(API_PATHS.CONTACT_EVENTS, { email }), CURSOR_STYLES.CURSOR, options, EventQuery(options)),

    listCards: (options: ContactCardListOptions = {}): Promise<Page<ContactCardResource>> =>
        FetchPage<ContactCardResource>(transport, API_PATHS.CONTACT_CARDS, CURSOR_STYLES.CURSOR, options, CardQuery(options)),

    listAllCards: (options: ContactCardListOptions = {}): Promise<Array<ContactCardResource>> =>
        CollectAll<ContactCardResource>(transport, API_PATHS.CONTACT_CARDS, CURSOR_STYLES.CURSOR, options, CardQuery(options)),

    iterateCards: (options: ContactCardListOptions = {}): AsyncGenerator<ContactCardResource, void, undefined> =>
        IteratePages<ContactCardResource>(transport, API_PATHS.CONTACT_CARDS, CURSOR_STYLES.CURSOR, options, CardQuery(options)),

    listAddressBooks: (options: RequestScope = {}): Promise<Array<ContactAddressBookResource>> =>
        FetchList<ContactAddressBookResource>(transport, API_PATHS.ADDRESS_BOOKS, options),

    setAddressBookMember: (id: string, memberId: string, body: MemberAccessSet, options: RequestScope = {}): Promise<ContactAddressBookMemberResource> =>
        transport.request<ContactAddressBookMemberResource>(RequestPath(API_PATHS.ADDRESS_BOOK_MEMBER, { id, memberId }), {
            method: HTTP_METHODS.PUT,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removeAddressBookMember: (id: string, memberId: string, options: RequestScope = {}): Promise<DeletedContactAddressBookMemberResource> =>
        transport.request<DeletedContactAddressBookMemberResource>(RequestPath(API_PATHS.ADDRESS_BOOK_MEMBER, { id, memberId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getCard: (id: string, options: RequestScope = {}): Promise<ContactCardResource> =>
        transport.request<ContactCardResource>(RequestPath(API_PATHS.CONTACT_CARD, { id }), { signal: options.signal, apiKey: options.apiKey }),

    createCard: (body: ContactCardCreate, options: RequestScope = {}): Promise<ContactCardResource> =>
        transport.request<ContactCardResource>(API_PATHS.CONTACT_CARDS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    updateCard: (id: string, patch: ContactCardPatch, options: RequestScope = {}): Promise<ContactCardResource> =>
        transport.request<ContactCardResource>(RequestPath(API_PATHS.CONTACT_CARD, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteCard: (id: string, options: RequestScope = {}): Promise<DeletedContactCardResource> =>
        transport.request<DeletedContactCardResource>(RequestPath(API_PATHS.CONTACT_CARD, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    findDuplicateCards: (options: RequestScope = {}): Promise<ContactCardDuplicateListResource> =>
        transport.request<ContactCardDuplicateListResource>(API_PATHS.CONTACT_CARD_DUPLICATES, {
            signal: options.signal,
            apiKey: options.apiKey
        }),

    mergeCards: (id: string, body: ContactCardMerge, options: RequestScope = {}): Promise<ContactCardResource> =>
        transport.request<ContactCardResource>(RequestPath(API_PATHS.CONTACT_CARD_MERGE, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listBirthdays: (options: ContactBirthdayOptions): Promise<Array<ContactBirthdayResource>> =>
        FetchList<ContactBirthdayResource>(transport, API_PATHS.CONTACT_BIRTHDAYS, options, BirthdayQuery(options)),

    importVcf: (data: RawBody, options: ItemImportUploadOptions = {}): Promise<ContactImportResource> =>
        transport.request<ContactImportResource>(API_PATHS.CONTACT_IMPORTS, {
            method: HTTP_METHODS.POST,
            query: { [QUERY_KEYS.FILENAME]: options.filename },
            raw: data,
            contentType: CONTENT_TYPES.VCARD,
            timeoutMs: ImageTimeout(transport),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listImports: (options: ListOptions = {}): Promise<Page<ContactImportResource>> =>
        FetchPage<ContactImportResource>(transport, API_PATHS.CONTACT_IMPORTS, CURSOR_STYLES.CURSOR, options),

    listAllImports: (options: ListOptions = {}): Promise<Array<ContactImportResource>> =>
        CollectAll<ContactImportResource>(transport, API_PATHS.CONTACT_IMPORTS, CURSOR_STYLES.CURSOR, options),

    iterateImports: (options: ListOptions = {}): AsyncGenerator<ContactImportResource, void, undefined> =>
        IteratePages<ContactImportResource>(transport, API_PATHS.CONTACT_IMPORTS, CURSOR_STYLES.CURSOR, options),

    getImport: (id: string, options: RequestScope = {}): Promise<ContactImportResource> =>
        transport.request<ContactImportResource>(RequestPath(API_PATHS.CONTACT_IMPORT, { id }), { signal: options.signal, apiKey: options.apiKey }),

    undoImport: (id: string, options: RequestScope = {}): Promise<ContactImportResource> =>
        transport.request<ContactImportResource>(RequestPath(API_PATHS.CONTACT_IMPORT_UNDO, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Contacts