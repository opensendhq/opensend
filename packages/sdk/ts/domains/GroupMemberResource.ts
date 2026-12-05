import type { AddressForwardStatus } from '@/ts/domains/AddressForwardStatus'
import type { GroupMemberKind } from '@/ts/domains/GroupMemberKind'

export type GroupMemberResource = {
    object: 'group_member'
    id: string
    groupAddressId: string
    kind: GroupMemberKind
    addressId: string | null
    address: string
    email: string | null
    group: boolean
    status: AddressForwardStatus
    confirmedAt: string | null
    askedAt: string | null
    addedBy: string | null
    createdAt: string
}