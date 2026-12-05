import type {
    ClearNotificationsOptions,
    ListOptions,
    NotificationCountResource,
    NotificationListEnvelope,
    NotificationPage,
    NotificationsClearedResource,
    NotificationsReadResource,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const Notifications = (transport: Transport) => ({
    list: async (options: ListOptions = {}): Promise<NotificationPage> => {
        const payload = await transport.request<NotificationListEnvelope | undefined>(API_PATHS.NOTIFICATIONS, {
            query: { [QUERY_KEYS.LIMIT]: options.limit, [QUERY_KEYS.CURSOR]: options.cursor },
            signal: options.signal,
            apiKey: options.apiKey
        })

        const nextCursor = typeof payload?.nextCursor === 'string' && payload.nextCursor.length > 0 ? payload.nextCursor : null

        return {
            items: payload?.data ?? [],
            unreadCount: payload?.unreadCount ?? 0,
            hasMore: typeof payload?.hasMore === 'boolean' ? payload.hasMore : nextCursor !== null,
            nextCursor
        }
    },

    unreadCount: (options: RequestScope = {}): Promise<NotificationCountResource> =>
        transport.request<NotificationCountResource>(API_PATHS.NOTIFICATIONS_UNREAD_COUNT, { signal: options.signal, apiKey: options.apiKey }),

    markRead: (ids: Array<string>, options: RequestScope = {}): Promise<NotificationsReadResource> =>
        transport.request<NotificationsReadResource>(API_PATHS.NOTIFICATIONS_READ, {
            method: HTTP_METHODS.POST,
            body: { ids },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    markAllRead: (options: RequestScope = {}): Promise<NotificationsReadResource> =>
        transport.request<NotificationsReadResource>(API_PATHS.NOTIFICATIONS_READ_ALL, {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    clear: (options: ClearNotificationsOptions = {}): Promise<NotificationsClearedResource> =>
        transport.request<NotificationsClearedResource>(API_PATHS.NOTIFICATIONS_CLEAR, {
            method: HTTP_METHODS.POST,
            body: options.declineInvitations === undefined ? {} : { declineInvitations: options.declineInvitations },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Notifications