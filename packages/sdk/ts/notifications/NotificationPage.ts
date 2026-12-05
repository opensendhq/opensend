import type { NotificationResource } from '@/ts/notifications/NotificationResource'

export type NotificationPage = {
    items: Array<NotificationResource>
    unreadCount: number
    hasMore: boolean
    nextCursor: string | null
}