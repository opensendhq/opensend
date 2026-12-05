import type { BuiltinRole } from '@/ts/common/BuiltinRole'
import type { MemberAddressResource } from '@/ts/members/MemberAddressResource'
import type { MemberDomainResource } from '@/ts/members/MemberDomainResource'
import type { Permission } from '@/ts/common/Permission'

export type MemberResource = {
    object: 'member'
    userId: string
    email: string
    name: string | null
    image: string | null
    isOwner: boolean
    role: { id: string | null, name: string, builtin: BuiltinRole | null }
    implied: boolean
    permissions: Array<Permission>
    addresses: Array<MemberAddressResource>
    domains: Array<MemberDomainResource>
    createdAt: string | null
}