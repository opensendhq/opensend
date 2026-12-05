import type {
    DirectoryPeopleListOptions,
    DirectoryPersonListResource,
    DirectorySyncDisconnectedResource,
    DirectorySyncResource,
    DirectorySyncTokenResource,
    InvitationResource,
    ListOptions,
    MemberAdd,
    MemberAddressGrant,
    MemberDomainGrant,
    MemberListOptions,
    MemberPatch,
    MemberResource,
    Page,
    RemovedMemberResource,
    RequestScope,
    RevokedInvitationResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'
import SearchQuery from '@/core/SearchQuery'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const Members = (transport: Transport) => ({
    list: (options: MemberListOptions = {}): Promise<Page<MemberResource>> =>
        FetchPage<MemberResource>(transport, API_PATHS.MEMBERS, CURSOR_STYLES.CURSOR, options, SearchQuery(options)),

    listAll: (options: MemberListOptions = {}): Promise<Array<MemberResource>> =>
        CollectAll<MemberResource>(transport, API_PATHS.MEMBERS, CURSOR_STYLES.CURSOR, options, SearchQuery(options)),

    iterate: (options: MemberListOptions = {}): AsyncGenerator<MemberResource, void, undefined> =>
        IteratePages<MemberResource>(transport, API_PATHS.MEMBERS, CURSOR_STYLES.CURSOR, options, SearchQuery(options)),

    get: (userId: string, options: RequestScope = {}): Promise<MemberResource> =>
        transport.request<MemberResource>(RequestPath(API_PATHS.MEMBER, { userId }), { signal: options.signal, apiKey: options.apiKey }),

    add: (body: MemberAdd, options: RequestScope = {}): Promise<InvitationResource> =>
        transport.request<InvitationResource>(API_PATHS.MEMBERS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (userId: string, patch: MemberPatch, options: RequestScope = {}): Promise<MemberResource> =>
        transport.request<MemberResource>(RequestPath(API_PATHS.MEMBER, { userId }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    remove: (userId: string, options: RequestScope = {}): Promise<RemovedMemberResource> =>
        transport.request<RemovedMemberResource>(RequestPath(API_PATHS.MEMBER, { userId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    grantAddress: (userId: string, body: MemberAddressGrant, options: RequestScope = {}): Promise<MemberResource> =>
        transport.request<MemberResource>(RequestPath(API_PATHS.MEMBER_ADDRESSES, { userId }), {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    revokeAddress: (userId: string, addressId: string, options: RequestScope = {}): Promise<MemberResource> =>
        transport.request<MemberResource>(RequestPath(API_PATHS.MEMBER_ADDRESS, { userId, addressId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    grantDomain: (userId: string, body: MemberDomainGrant, options: RequestScope = {}): Promise<MemberResource> =>
        transport.request<MemberResource>(RequestPath(API_PATHS.MEMBER_DOMAINS, { userId }), {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    revokeDomain: (userId: string, domainId: string, options: RequestScope = {}): Promise<MemberResource> =>
        transport.request<MemberResource>(RequestPath(API_PATHS.MEMBER_DOMAIN, { userId, domainId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listInvitations: (options: ListOptions = {}): Promise<Page<InvitationResource>> =>
        FetchPage<InvitationResource>(transport, API_PATHS.MEMBER_INVITATIONS, CURSOR_STYLES.CURSOR, options),

    listAllInvitations: (options: ListOptions = {}): Promise<Array<InvitationResource>> =>
        CollectAll<InvitationResource>(transport, API_PATHS.MEMBER_INVITATIONS, CURSOR_STYLES.CURSOR, options),

    iterateInvitations: (options: ListOptions = {}): AsyncGenerator<InvitationResource, void, undefined> =>
        IteratePages<InvitationResource>(transport, API_PATHS.MEMBER_INVITATIONS, CURSOR_STYLES.CURSOR, options),

    revokeInvitation: (invitationId: string, options: RequestScope = {}): Promise<RevokedInvitationResource> =>
        transport.request<RevokedInvitationResource>(RequestPath(API_PATHS.MEMBER_INVITATION, { invitationId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    resendInvitation: (invitationId: string, options: RequestScope = {}): Promise<InvitationResource> =>
        transport.request<InvitationResource>(RequestPath(API_PATHS.MEMBER_INVITATION_RESEND, { invitationId }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getDirectorySync: (options: RequestScope = {}): Promise<DirectorySyncResource> =>
        transport.request<DirectorySyncResource>(API_PATHS.DIRECTORY_SYNC, { signal: options.signal, apiKey: options.apiKey }),

    connectDirectorySync: (options: RequestScope = {}): Promise<DirectorySyncTokenResource> =>
        transport.request<DirectorySyncTokenResource>(API_PATHS.DIRECTORY_SYNC, {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    disconnectDirectorySync: (options: RequestScope = {}): Promise<DirectorySyncDisconnectedResource> =>
        transport.request<DirectorySyncDisconnectedResource>(API_PATHS.DIRECTORY_SYNC, {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listDirectoryPeople: (options: DirectoryPeopleListOptions = {}): Promise<DirectoryPersonListResource> =>
        transport.request<DirectoryPersonListResource>(API_PATHS.DIRECTORY_SYNC_PEOPLE, {
            query: {
                [QUERY_KEYS.START_INDEX]: options.startIndex,
                [QUERY_KEYS.COUNT]: options.count
            },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setDirectoryDefaultRole: (roleId: string | null, options: RequestScope = {}): Promise<DirectorySyncResource> =>
        transport.request<DirectorySyncResource>(API_PATHS.DIRECTORY_SYNC_DEFAULT_ROLE, {
            method: HTTP_METHODS.PUT,
            body: { roleId },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setDirectoryGroupRole: (groupId: string, roleId: string | null, options: RequestScope = {}): Promise<DirectorySyncResource> =>
        transport.request<DirectorySyncResource>(RequestPath(API_PATHS.DIRECTORY_SYNC_GROUP_ROLE, { groupId }), {
            method: HTTP_METHODS.PUT,
            body: { roleId },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Members