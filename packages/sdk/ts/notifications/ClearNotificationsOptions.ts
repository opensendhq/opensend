import type { RequestScope } from '@/ts/core/RequestScope'

export type ClearNotificationsOptions = RequestScope & {
    declineInvitations?: boolean
}