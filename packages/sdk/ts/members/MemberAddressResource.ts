import type { MemberAccess } from '@/ts/members/MemberAccess'

export type MemberAddressResource = {
    addressId: string
    address: string
    access: MemberAccess
}