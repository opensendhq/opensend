import type {
    AddressRouteCreate,
    AddressRoutePatch,
    AddressRouteResource,
    AddressRouteTestInput,
    AddressRouteTestResource,
    DeletedAddressRouteResource,
    DeletedGroupMemberResource,
    GroupMemberResource,
    GroupMembersAdd,
    GroupMembersAddedResource,
    AddressForwardChangeResource,
    AddressForwardConsentResource,
    AddressForwardListResource,
    AddressForwardPatch,
    AddressForwardsAdd,
    AddressForwardsAddedResource,
    AddressLoginResource,
    AddressLimitsPatch,
    AddressLimitsResource,
    AddressLoginSet,
    AddressMemberListResource,
    AppPasswordCreate,
    AppPasswordListResource,
    AppPasswordPatch,
    AppPasswordResource,
    CreatedAppPasswordResource,
    DeletedAddressForwardResource,
    DeletedAddressLoginResource,
    DeletedAppPasswordResource,
    DeletedDomainAddressResource,
    DeletedDomainResource,
    DomainAddressCreate,
    DomainAddressPatch,
    DomainAddressPhotoOptions,
    DomainAddressResource,
    DomainCreate,
    DomainDeleteOptions,
    DomainDetailResource,
    DomainDnsOptions,
    DomainDnsResource,
    DomainDnsSync,
    DomainDnsSyncResource,
    DomainDnsZoneSet,
    DomainListOptions,
    DomainLogoCertificateSet,
    DomainLogoChangeResource,
    DomainLogoSet,
    DomainLogoStatusResource,
    DomainPatch,
    DomainResource,
    GravatarPublishResource,
    ListOptions,
    MailAppProfileLinkCreate,
    MailAppProfileLinkResource,
    MailAppSettingsPatch,
    MailAppSettingsResource,
    MailAppSetupResource,
    MailAppSetupSend,
    Page,
    RawBody,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CropQuery } from '@/resources/images/CropQuery'
import { ImageTimeout } from '@/resources/images/ImageTimeout'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'
import SearchQuery from '@/core/SearchQuery'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const PhotoType = (data: RawBody, options: DomainAddressPhotoOptions): string | undefined => {
    if (options.contentType) return options.contentType

    return typeof Blob !== 'undefined' && data instanceof Blob && data.type ? data.type : undefined
}

const Domains = (transport: Transport) => ({
    list: (options: DomainListOptions = {}): Promise<Page<DomainResource>> =>
        FetchPage<DomainResource>(transport, API_PATHS.DOMAINS, CURSOR_STYLES.CURSOR, options, SearchQuery(options)),

    listAll: (options: DomainListOptions = {}): Promise<Array<DomainResource>> =>
        CollectAll<DomainResource>(transport, API_PATHS.DOMAINS, CURSOR_STYLES.CURSOR, options, SearchQuery(options)),

    iterate: (options: DomainListOptions = {}): AsyncGenerator<DomainResource, void, undefined> =>
        IteratePages<DomainResource>(transport, API_PATHS.DOMAINS, CURSOR_STYLES.CURSOR, options, SearchQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<DomainDetailResource> =>
        transport.request<DomainDetailResource>(RequestPath(API_PATHS.DOMAIN, { id }), { signal: options.signal, apiKey: options.apiKey }),

    create: (body: DomainCreate, options: RequestScope = {}): Promise<DomainDetailResource> =>
        transport.request<DomainDetailResource>(API_PATHS.DOMAINS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    verify: (id: string, options: RequestScope = {}): Promise<DomainDetailResource> =>
        transport.request<DomainDetailResource>(RequestPath(API_PATHS.DOMAIN_VERIFY, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: DomainPatch, options: RequestScope = {}): Promise<DomainDetailResource> =>
        transport.request<DomainDetailResource>(RequestPath(API_PATHS.DOMAIN, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: DomainDeleteOptions = {}): Promise<DeletedDomainResource> =>
        transport.request<DeletedDomainResource>(RequestPath(API_PATHS.DOMAIN, { id }), {
            method: HTTP_METHODS.DELETE,
            query: { [QUERY_KEYS.CONFIRM]: options.confirm },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getLogo: (id: string, options: RequestScope = {}): Promise<DomainLogoStatusResource> =>
        transport.request<DomainLogoStatusResource>(RequestPath(API_PATHS.DOMAIN_LOGO, { id }), { signal: options.signal, apiKey: options.apiKey }),

    setLogo: (id: string, body: DomainLogoSet, options: RequestScope = {}): Promise<DomainLogoChangeResource> =>
        transport.request<DomainLogoChangeResource>(RequestPath(API_PATHS.DOMAIN_LOGO, { id }), {
            method: HTTP_METHODS.PUT,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removeLogo: (id: string, options: RequestScope = {}): Promise<DomainLogoChangeResource> =>
        transport.request<DomainLogoChangeResource>(RequestPath(API_PATHS.DOMAIN_LOGO, { id }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setLogoCertificate: (id: string, body: DomainLogoCertificateSet, options: RequestScope = {}): Promise<DomainLogoChangeResource> =>
        transport.request<DomainLogoChangeResource>(RequestPath(API_PATHS.DOMAIN_LOGO_CERTIFICATE, { id }), {
            method: HTTP_METHODS.PUT,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removeLogoCertificate: (id: string, options: RequestScope = {}): Promise<DomainLogoChangeResource> =>
        transport.request<DomainLogoChangeResource>(RequestPath(API_PATHS.DOMAIN_LOGO_CERTIFICATE, { id }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listAddresses: (id: string, options: ListOptions = {}): Promise<Page<DomainAddressResource>> =>
        FetchPage<DomainAddressResource>(transport, RequestPath(API_PATHS.DOMAIN_ADDRESSES, { id }), CURSOR_STYLES.CURSOR, options),

    listAllAddresses: (id: string, options: ListOptions = {}): Promise<Array<DomainAddressResource>> =>
        CollectAll<DomainAddressResource>(transport, RequestPath(API_PATHS.DOMAIN_ADDRESSES, { id }), CURSOR_STYLES.CURSOR, options),

    iterateAddresses: (id: string, options: ListOptions = {}): AsyncGenerator<DomainAddressResource, void, undefined> =>
        IteratePages<DomainAddressResource>(transport, RequestPath(API_PATHS.DOMAIN_ADDRESSES, { id }), CURSOR_STYLES.CURSOR, options),

    createAddress: (id: string, body: DomainAddressCreate, options: RequestScope = {}): Promise<DomainAddressResource> =>
        transport.request<DomainAddressResource>(RequestPath(API_PATHS.DOMAIN_ADDRESSES, { id }), {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getAddress: (id: string, addressId: string, options: RequestScope = {}): Promise<DomainAddressResource> =>
        transport.request<DomainAddressResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS, { id, addressId }), { signal: options.signal, apiKey: options.apiKey }),

    updateAddress: (id: string, addressId: string, patch: DomainAddressPatch, options: RequestScope = {}): Promise<DomainAddressResource> =>
        transport.request<DomainAddressResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS, { id, addressId }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setAddressPhoto: (id: string, addressId: string, data: RawBody, options: DomainAddressPhotoOptions = {}): Promise<DomainAddressResource> =>
        transport.request<DomainAddressResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_PHOTO, { id, addressId }), {
            method: HTTP_METHODS.PUT,
            query: CropQuery(options.crop),
            raw: data,
            contentType: PhotoType(data, options),
            repeatable: true,
            timeoutMs: ImageTimeout(transport),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removeAddressPhoto: (id: string, addressId: string, options: RequestScope = {}): Promise<DomainAddressResource> =>
        transport.request<DomainAddressResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_PHOTO, { id, addressId }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    startGravatarPublish: (id: string, addressId: string, options: RequestScope = {}): Promise<GravatarPublishResource> =>
        transport.request<GravatarPublishResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_PHOTO_GRAVATAR, { id, addressId }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteAddress: (id: string, addressId: string, options: RequestScope = {}): Promise<DeletedDomainAddressResource> =>
        transport.request<DeletedDomainAddressResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS, { id, addressId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listAddressForwards: (id: string, addressId: string, options: RequestScope = {}): Promise<AddressForwardListResource> =>
        transport.request<AddressForwardListResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_FORWARDS, { id, addressId }), { signal: options.signal, apiKey: options.apiKey }),

    addAddressForwards: (id: string, addressId: string, body: AddressForwardsAdd, options: RequestScope = {}): Promise<AddressForwardsAddedResource> =>
        transport.request<AddressForwardsAddedResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_FORWARDS, { id, addressId }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    updateAddressForward: (id: string, addressId: string, forwardId: string, patch: AddressForwardPatch, options: RequestScope = {}): Promise<AddressForwardChangeResource> =>
        transport.request<AddressForwardChangeResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_FORWARD, { id, addressId, forwardId }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteAddressForward: (id: string, addressId: string, forwardId: string, options: RequestScope = {}): Promise<DeletedAddressForwardResource> =>
        transport.request<DeletedAddressForwardResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_FORWARD, { id, addressId, forwardId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    resendAddressForwardConsent: (id: string, addressId: string, forwardId: string, options: RequestScope = {}): Promise<AddressForwardConsentResource> =>
        transport.request<AddressForwardConsentResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_FORWARD_RESEND, { id, addressId, forwardId }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listAddressMembers: (id: string, addressId: string, options: RequestScope = {}): Promise<AddressMemberListResource> =>
        transport.request<AddressMemberListResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_MEMBERS, { id, addressId }), { signal: options.signal, apiKey: options.apiKey }),

    getAddressLogin: (id: string, addressId: string, options: RequestScope = {}): Promise<AddressLoginResource> =>
        transport.request<AddressLoginResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_LOGIN, { id, addressId }), { signal: options.signal, apiKey: options.apiKey }),

    setAddressLogin: (id: string, addressId: string, body: AddressLoginSet, options: RequestScope = {}): Promise<AddressLoginResource> =>
        transport.request<AddressLoginResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_LOGIN, { id, addressId }), {
            method: HTTP_METHODS.PUT,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteAddressLogin: (id: string, addressId: string, options: RequestScope = {}): Promise<DeletedAddressLoginResource> =>
        transport.request<DeletedAddressLoginResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_LOGIN, { id, addressId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getMailAppSettings: (id: string, addressId: string, options: RequestScope = {}): Promise<MailAppSettingsResource> =>
        transport.request<MailAppSettingsResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_MAIL_APPS, { id, addressId }), { signal: options.signal, apiKey: options.apiKey }),

    updateMailAppSettings: (id: string, addressId: string, patch: MailAppSettingsPatch, options: RequestScope = {}): Promise<MailAppSettingsResource> =>
        transport.request<MailAppSettingsResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_MAIL_APPS, { id, addressId }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getAddressLimits: (id: string, addressId: string, options: RequestScope = {}): Promise<AddressLimitsResource> =>
        transport.request<AddressLimitsResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_LIMITS, { id, addressId }), { signal: options.signal, apiKey: options.apiKey }),

    updateAddressLimits: (id: string, addressId: string, patch: AddressLimitsPatch, options: RequestScope = {}): Promise<AddressLimitsResource> =>
        transport.request<AddressLimitsResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_LIMITS, { id, addressId }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listAppPasswords: (id: string, addressId: string, options: RequestScope = {}): Promise<AppPasswordListResource> =>
        transport.request<AppPasswordListResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_APP_PASSWORDS, { id, addressId }), { signal: options.signal, apiKey: options.apiKey }),

    createAppPassword: (id: string, addressId: string, body: AppPasswordCreate, options: RequestScope = {}): Promise<CreatedAppPasswordResource> =>
        transport.request<CreatedAppPasswordResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_APP_PASSWORDS, { id, addressId }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    updateAppPassword: (id: string, addressId: string, passwordId: string, patch: AppPasswordPatch, options: RequestScope = {}): Promise<AppPasswordResource> =>
        transport.request<AppPasswordResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_APP_PASSWORD, { id, addressId, passwordId }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteAppPassword: (id: string, addressId: string, passwordId: string, options: RequestScope = {}): Promise<DeletedAppPasswordResource> =>
        transport.request<DeletedAppPasswordResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_APP_PASSWORD, { id, addressId, passwordId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    sendMailAppSetup: (id: string, addressId: string, body: MailAppSetupSend, options: RequestScope = {}): Promise<MailAppSetupResource> =>
        transport.request<MailAppSetupResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_MAIL_APP_SETUP, { id, addressId }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    createMailAppProfileLink: (id: string, addressId: string, body: MailAppProfileLinkCreate, options: RequestScope = {}): Promise<MailAppProfileLinkResource> =>
        transport.request<MailAppProfileLinkResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_MAIL_APP_PROFILE_LINK, { id, addressId }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getDns: (id: string, options: DomainDnsOptions = {}): Promise<DomainDnsResource> =>
        transport.request<DomainDnsResource>(RequestPath(API_PATHS.DOMAIN_DNS, { id }), {
            query: { [QUERY_KEYS.REFRESH]: options.refresh },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setDnsZone: (id: string, body: DomainDnsZoneSet, options: RequestScope = {}): Promise<DomainDnsResource> =>
        transport.request<DomainDnsResource>(RequestPath(API_PATHS.DOMAIN_DNS, { id }), {
            method: HTTP_METHODS.PUT,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    syncDns: (id: string, body: DomainDnsSync = {}, options: RequestScope = {}): Promise<DomainDnsSyncResource> =>
        transport.request<DomainDnsSyncResource>(RequestPath(API_PATHS.DOMAIN_DNS_SYNC, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listRoutes: (id: string, options: ListOptions = {}): Promise<Page<AddressRouteResource>> =>
        FetchPage<AddressRouteResource>(transport, RequestPath(API_PATHS.DOMAIN_ROUTES, { id }), CURSOR_STYLES.CURSOR, options),

    listAllRoutes: (id: string, options: ListOptions = {}): Promise<Array<AddressRouteResource>> =>
        CollectAll<AddressRouteResource>(transport, RequestPath(API_PATHS.DOMAIN_ROUTES, { id }), CURSOR_STYLES.CURSOR, options),

    iterateRoutes: (id: string, options: ListOptions = {}): AsyncGenerator<AddressRouteResource, void, undefined> =>
        IteratePages<AddressRouteResource>(transport, RequestPath(API_PATHS.DOMAIN_ROUTES, { id }), CURSOR_STYLES.CURSOR, options),

    createRoute: (id: string, body: AddressRouteCreate, options: RequestScope = {}): Promise<AddressRouteResource> =>
        transport.request<AddressRouteResource>(RequestPath(API_PATHS.DOMAIN_ROUTES, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getRoute: (id: string, routeId: string, options: RequestScope = {}): Promise<AddressRouteResource> =>
        transport.request<AddressRouteResource>(RequestPath(API_PATHS.DOMAIN_ROUTE, { id, routeId }), { signal: options.signal, apiKey: options.apiKey }),

    updateRoute: (id: string, routeId: string, patch: AddressRoutePatch, options: RequestScope = {}): Promise<AddressRouteResource> =>
        transport.request<AddressRouteResource>(RequestPath(API_PATHS.DOMAIN_ROUTE, { id, routeId }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    testRoute: (id: string, body: AddressRouteTestInput, options: RequestScope = {}): Promise<AddressRouteTestResource> =>
        transport.request<AddressRouteTestResource>(RequestPath(API_PATHS.DOMAIN_ROUTE_TEST, { id }), {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteRoute: (id: string, routeId: string, options: RequestScope = {}): Promise<DeletedAddressRouteResource> =>
        transport.request<DeletedAddressRouteResource>(RequestPath(API_PATHS.DOMAIN_ROUTE, { id, routeId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listGroupMembers: (id: string, addressId: string, options: ListOptions = {}): Promise<Page<GroupMemberResource>> =>
        FetchPage<GroupMemberResource>(transport, RequestPath(API_PATHS.DOMAIN_ADDRESS_GROUP_MEMBERS, { id, addressId }), CURSOR_STYLES.CURSOR, options),

    listAllGroupMembers: (id: string, addressId: string, options: ListOptions = {}): Promise<Array<GroupMemberResource>> =>
        CollectAll<GroupMemberResource>(transport, RequestPath(API_PATHS.DOMAIN_ADDRESS_GROUP_MEMBERS, { id, addressId }), CURSOR_STYLES.CURSOR, options),

    iterateGroupMembers: (id: string, addressId: string, options: ListOptions = {}): AsyncGenerator<GroupMemberResource, void, undefined> =>
        IteratePages<GroupMemberResource>(transport, RequestPath(API_PATHS.DOMAIN_ADDRESS_GROUP_MEMBERS, { id, addressId }), CURSOR_STYLES.CURSOR, options),

    addGroupMembers: (id: string, addressId: string, body: GroupMembersAdd, options: RequestScope = {}): Promise<GroupMembersAddedResource> =>
        transport.request<GroupMembersAddedResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_GROUP_MEMBERS, { id, addressId }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removeGroupMember: (id: string, addressId: string, memberId: string, options: RequestScope = {}): Promise<DeletedGroupMemberResource> =>
        transport.request<DeletedGroupMemberResource>(RequestPath(API_PATHS.DOMAIN_ADDRESS_GROUP_MEMBER, { id, addressId, memberId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Domains