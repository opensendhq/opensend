import type { BuiltinRole } from '@/ts/common/BuiltinRole'
import type { MemberAddressResource } from '@/ts/members/MemberAddressResource'
import type { MemberDomainResource } from '@/ts/members/MemberDomainResource'

export type InvitationResource = {
    object: 'invitation'
    id: string
    email: string
    role: { id: string, name: string, builtin: BuiltinRole | null }
    addresses: Array<MemberAddressResource>
    domains: Array<MemberDomainResource>
    expiresAt: string
    expired: boolean
    lastSentAt: string
    delivered: boolean | null
    deliveryError: string | null
    createdAt: string
}