import type { RequestScope } from '@/ts/core/RequestScope'

export type InvitationAcceptOptions = RequestScope & {
    activate?: boolean
}