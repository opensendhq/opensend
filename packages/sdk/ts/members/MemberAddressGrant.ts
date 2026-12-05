import type { MemberAccess } from '@/ts/members/MemberAccess'

export type MemberAddressGrant = {
    addressId: string
    access?: MemberAccess
}