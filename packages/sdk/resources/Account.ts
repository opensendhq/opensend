import type {
    AcceptedInvitationResource,
    AccountPhotoOptions,
    AccountPhotoResource,
    AccountResource,
    ConnectedAppRequestListOptions,
    ConnectedAppRequestResource,
    ConnectedAppResource,
    DeclinedInvitationResource,
    DeclinedOwnershipOfferResource,
    EmailNotificationCategory,
    EmailNotificationSet,
    EndedConnectedAppElevationResource,
    IncomingOwnershipOfferResource,
    InvitationAcceptOptions,
    ListOptions,
    NotificationSettingsResource,
    OwnershipTransferResource,
    Page,
    PasskeyResource,
    PushDeviceResource,
    PushNotificationSet,
    PushTestResource,
    PushTestSend,
    RawBody,
    ReceivedInvitationResource,
    RemovedPasskeyResource,
    RemovedPushDeviceResource,
    RemovedSignInMethodResource,
    RequestScope,
    RevokedConnectedAppResource,
    RevokedSessionResource,
    SecurityEventResource,
    SessionResource,
    SessionSweepOptions,
    SessionSweepResource,
    SignInMethodLinkResource,
    SignInMethodsResource,
    SignInProvider,
    UsernameAvailabilityResource,
    UsernameResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CropQuery } from '@/resources/images/CropQuery'
import { ImageTimeout } from '@/resources/images/ImageTimeout'

import { CollectAll, FetchList, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { RequestQuery } from '@/resources/keys/LogQuery'

const PhotoType = (data: RawBody, options: AccountPhotoOptions): string | undefined => {
    if (options.contentType) return options.contentType

    return typeof Blob !== 'undefined' && data instanceof Blob && data.type ? data.type : undefined
}

const Account = (transport: Transport) => ({
    setName: (name: string, options: RequestScope = {}): Promise<AccountResource> =>
        transport.request<AccountResource>(API_PATHS.ACCOUNT, {
            method: HTTP_METHODS.PATCH,
            body: { name },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getNotifications: (options: RequestScope = {}): Promise<NotificationSettingsResource> =>
        transport.request<NotificationSettingsResource>(API_PATHS.ACCOUNT_NOTIFICATIONS, { signal: options.signal, apiKey: options.apiKey }),

    setEmailNotification: (category: EmailNotificationCategory, body: EmailNotificationSet, options: RequestScope = {}): Promise<NotificationSettingsResource> =>
        transport.request<NotificationSettingsResource>(RequestPath(API_PATHS.ACCOUNT_NOTIFICATION_EMAIL, { category }), {
            method: HTTP_METHODS.PUT,
            body: { enabled: body.enabled },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setPushMuted: (workspaceId: string, body: PushNotificationSet, options: RequestScope = {}): Promise<NotificationSettingsResource> =>
        transport.request<NotificationSettingsResource>(RequestPath(API_PATHS.ACCOUNT_NOTIFICATION_PUSH, { workspaceId }), {
            method: HTTP_METHODS.PUT,
            body: { muted: body.muted },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listPushDevices: (options: RequestScope = {}): Promise<Array<PushDeviceResource>> =>
        FetchList<PushDeviceResource>(transport, API_PATHS.ACCOUNT_PUSH_DEVICES, options),

    removePushDevice: (deviceId: string, options: RequestScope = {}): Promise<RemovedPushDeviceResource> =>
        transport.request<RemovedPushDeviceResource>(RequestPath(API_PATHS.ACCOUNT_PUSH_DEVICE, { deviceId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    sendTestPush: (body: PushTestSend = {}, options: RequestScope = {}): Promise<PushTestResource> =>
        transport.request<PushTestResource>(API_PATHS.ACCOUNT_PUSH_DEVICES_TEST, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setPhoto: (data: RawBody, options: AccountPhotoOptions = {}): Promise<AccountPhotoResource> =>
        transport.request<AccountPhotoResource>(API_PATHS.ACCOUNT_PHOTO, {
            method: HTTP_METHODS.PUT,
            query: CropQuery(options.crop),
            raw: data,
            contentType: PhotoType(data, options),
            repeatable: true,
            timeoutMs: ImageTimeout(transport),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removePhoto: (options: RequestScope = {}): Promise<AccountPhotoResource> =>
        transport.request<AccountPhotoResource>(API_PATHS.ACCOUNT_PHOTO, {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getUsername: (options: RequestScope = {}): Promise<UsernameResource> =>
        transport.request<UsernameResource>(API_PATHS.ACCOUNT_USERNAME, { signal: options.signal, apiKey: options.apiKey }),

    checkUsername: (username: string, options: RequestScope = {}): Promise<UsernameAvailabilityResource> =>
        transport.request<UsernameAvailabilityResource>(API_PATHS.ACCOUNT_USERNAME_AVAILABILITY, {
            query: { [QUERY_KEYS.USERNAME]: username },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setUsername: (username: string, options: RequestScope = {}): Promise<UsernameResource> =>
        transport.request<UsernameResource>(API_PATHS.ACCOUNT_USERNAME, {
            method: HTTP_METHODS.PUT,
            body: { username },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listConnectedApps: (options: RequestScope = {}): Promise<Array<ConnectedAppResource>> =>
        FetchList<ConnectedAppResource>(transport, API_PATHS.ACCOUNT_CONNECTED_APPS, options),

    listConnectedAppRequests: (clientId: string, options: ConnectedAppRequestListOptions = {}): Promise<Page<ConnectedAppRequestResource>> =>
        FetchPage<ConnectedAppRequestResource>(transport, RequestPath(API_PATHS.ACCOUNT_CONNECTED_APP_REQUESTS, { clientId }), CURSOR_STYLES.CURSOR, options, RequestQuery(options)),

    listAllConnectedAppRequests: (clientId: string, options: ConnectedAppRequestListOptions = {}): Promise<Array<ConnectedAppRequestResource>> =>
        CollectAll<ConnectedAppRequestResource>(transport, RequestPath(API_PATHS.ACCOUNT_CONNECTED_APP_REQUESTS, { clientId }), CURSOR_STYLES.CURSOR, options, RequestQuery(options)),

    iterateConnectedAppRequests: (clientId: string, options: ConnectedAppRequestListOptions = {}): AsyncGenerator<ConnectedAppRequestResource, void, undefined> =>
        IteratePages<ConnectedAppRequestResource>(transport, RequestPath(API_PATHS.ACCOUNT_CONNECTED_APP_REQUESTS, { clientId }), CURSOR_STYLES.CURSOR, options, RequestQuery(options)),

    revokeConnectedApp: (clientId: string, options: RequestScope = {}): Promise<RevokedConnectedAppResource> =>
        transport.request<RevokedConnectedAppResource>(RequestPath(API_PATHS.ACCOUNT_CONNECTED_APP, { clientId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    endConnectedAppElevation: (clientId: string, options: RequestScope = {}): Promise<EndedConnectedAppElevationResource> =>
        transport.request<EndedConnectedAppElevationResource>(RequestPath(API_PATHS.ACCOUNT_CONNECTED_APP_ELEVATION, { clientId }), {
            method: HTTP_METHODS.DELETE,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listSessions: (options: RequestScope = {}): Promise<Array<SessionResource>> =>
        FetchList<SessionResource>(transport, API_PATHS.ACCOUNT_SESSIONS, options),

    revokeSession: (sessionId: string, options: RequestScope = {}): Promise<RevokedSessionResource> =>
        transport.request<RevokedSessionResource>(RequestPath(API_PATHS.ACCOUNT_SESSION, { sessionId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    revokeSessions: (options: SessionSweepOptions = {}): Promise<SessionSweepResource> =>
        transport.request<SessionSweepResource>(API_PATHS.ACCOUNT_SESSIONS, {
            method: HTTP_METHODS.DELETE,
            query: { [QUERY_KEYS.CONNECTED_APPS]: options.connectedApps },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listSecurityEvents: (options: ListOptions = {}): Promise<Page<SecurityEventResource>> =>
        FetchPage<SecurityEventResource>(transport, API_PATHS.ACCOUNT_SECURITY_EVENTS, CURSOR_STYLES.CURSOR, options),

    listAllSecurityEvents: (options: ListOptions = {}): Promise<Array<SecurityEventResource>> =>
        CollectAll<SecurityEventResource>(transport, API_PATHS.ACCOUNT_SECURITY_EVENTS, CURSOR_STYLES.CURSOR, options),

    iterateSecurityEvents: (options: ListOptions = {}): AsyncGenerator<SecurityEventResource, void, undefined> =>
        IteratePages<SecurityEventResource>(transport, API_PATHS.ACCOUNT_SECURITY_EVENTS, CURSOR_STYLES.CURSOR, options),

    listPasskeys: (options: RequestScope = {}): Promise<Array<PasskeyResource>> =>
        FetchList<PasskeyResource>(transport, API_PATHS.ACCOUNT_PASSKEYS, options),

    renamePasskey: (passkeyId: string, name: string, options: RequestScope = {}): Promise<PasskeyResource> =>
        transport.request<PasskeyResource>(RequestPath(API_PATHS.ACCOUNT_PASSKEY, { passkeyId }), {
            method: HTTP_METHODS.PATCH,
            body: { name },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    removePasskey: (passkeyId: string, options: RequestScope = {}): Promise<RemovedPasskeyResource> =>
        transport.request<RemovedPasskeyResource>(RequestPath(API_PATHS.ACCOUNT_PASSKEY, { passkeyId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listSignInMethods: (options: RequestScope = {}): Promise<SignInMethodsResource> =>
        transport.request<SignInMethodsResource>(API_PATHS.ACCOUNT_SIGN_IN_METHODS, { signal: options.signal, apiKey: options.apiKey }),

    connectSignInMethod: (provider: SignInProvider, options: RequestScope = {}): Promise<SignInMethodLinkResource> =>
        transport.request<SignInMethodLinkResource>(RequestPath(API_PATHS.ACCOUNT_SIGN_IN_METHOD_CONNECT, { provider }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    disconnectSignInMethod: (provider: SignInProvider, options: RequestScope = {}): Promise<RemovedSignInMethodResource> =>
        transport.request<RemovedSignInMethodResource>(RequestPath(API_PATHS.ACCOUNT_SIGN_IN_METHOD, { provider }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listInvitations: (options: RequestScope = {}): Promise<Array<ReceivedInvitationResource>> =>
        FetchList<ReceivedInvitationResource>(transport, API_PATHS.ACCOUNT_INVITATIONS, options),

    acceptInvitation: (invitationId: string, options: InvitationAcceptOptions = {}): Promise<AcceptedInvitationResource> =>
        transport.request<AcceptedInvitationResource>(RequestPath(API_PATHS.ACCOUNT_INVITATION_ACCEPT, { invitationId }), {
            method: HTTP_METHODS.POST,
            body: options.activate === undefined ? {} : { activate: options.activate },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    declineInvitation: (invitationId: string, options: RequestScope = {}): Promise<DeclinedInvitationResource> =>
        transport.request<DeclinedInvitationResource>(RequestPath(API_PATHS.ACCOUNT_INVITATION_DECLINE, { invitationId }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listOwnershipOffers: (options: RequestScope = {}): Promise<Array<IncomingOwnershipOfferResource>> =>
        FetchList<IncomingOwnershipOfferResource>(transport, API_PATHS.ACCOUNT_OWNERSHIP_OFFERS, options),

    acceptOwnershipOffer: (workspaceId: string, options: RequestScope = {}): Promise<OwnershipTransferResource> =>
        transport.request<OwnershipTransferResource>(RequestPath(API_PATHS.ACCOUNT_OWNERSHIP_OFFER_ACCEPT, { workspaceId }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    declineOwnershipOffer: (workspaceId: string, options: RequestScope = {}): Promise<DeclinedOwnershipOfferResource> =>
        transport.request<DeclinedOwnershipOfferResource>(RequestPath(API_PATHS.ACCOUNT_OWNERSHIP_OFFER_DECLINE, { workspaceId }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Account