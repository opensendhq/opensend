import type { AuditActorResource } from '@/ts/common/AuditActorResource'
import type { MemberAccess } from '@/ts/members/MemberAccess'
import type { WebhookAccessMember } from '@/ts/webhooks/WebhookAccessMember'

export type AddressAccessEventData = {
    addressId: string
    address: string
    member: WebhookAccessMember
    role: MemberAccess | null
    previousRole: MemberAccess | null
    actor: AuditActorResource | null
    changedAt: string
}