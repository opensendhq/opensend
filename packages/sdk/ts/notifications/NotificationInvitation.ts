import type { NotificationInvitationStatus } from '@/ts/notifications/NotificationInvitationStatus'

export type NotificationInvitation = {
    id: string
    workspaceId: string
    workspaceName: string
    roleName: string
    inviterName: string | null
    inviterEmail: string | null
    inviterImage: string | null
    addresses: number
    status: NotificationInvitationStatus
    expiresAt: string
}