export type NotificationsClearedResource = {
    object: 'notifications_cleared'
    cleared: number
    declinedInvitations: number
    openInvitations: number
    unreadCount: number
}