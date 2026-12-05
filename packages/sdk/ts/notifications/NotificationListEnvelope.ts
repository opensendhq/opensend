import type { NotificationResource } from '@/ts/notifications/NotificationResource'

export type NotificationListEnvelope = {
    object: 'list'
    data: Array<NotificationResource>
    unreadCount: number
    hasMore: boolean
    nextCursor: string | null
}