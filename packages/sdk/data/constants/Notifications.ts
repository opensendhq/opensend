export interface NotificationKinds {
    WORKSPACE_INVITATION: 'workspace-invitation'
    HELD_MAIL: 'held-mail'
}

export const NOTIFICATION_KINDS: NotificationKinds = {
    WORKSPACE_INVITATION: 'workspace-invitation',
    HELD_MAIL: 'held-mail'
}

export interface NotificationInvitationStatuses {
    OPEN: 'open'
    ACCEPTED: 'accepted'
    DECLINED: 'declined'
    WITHDRAWN: 'withdrawn'
    EXPIRED: 'expired'
}

export const NOTIFICATION_INVITATION_STATUSES: NotificationInvitationStatuses = {
    OPEN: 'open',
    ACCEPTED: 'accepted',
    DECLINED: 'declined',
    WITHDRAWN: 'withdrawn',
    EXPIRED: 'expired'
}