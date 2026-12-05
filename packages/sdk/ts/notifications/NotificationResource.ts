import type { NotificationHeldMail } from '@/ts/notifications/NotificationHeldMail'
import type { NotificationInvitation } from '@/ts/notifications/NotificationInvitation'
import type { NotificationKind } from '@/ts/notifications/NotificationKind'

export type NotificationResource = {
    object: 'notification'
    id: string
    kind: NotificationKind
    read: boolean
    readAt: string | null
    notifiedAt: string
    invitation: NotificationInvitation | null
    heldMail?: NotificationHeldMail
}