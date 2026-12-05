import type { AddressMemberVia } from '@/ts/domains/AddressMemberVia'
import type { MemberAccess } from '@/ts/members/MemberAccess'

export type AddressMemberResource = {
    object: 'address_member'
    userId: string
    email: string
    name: string | null
    image: string | null
    access: MemberAccess
    via: AddressMemberVia
    viaDomain: string | null
    removable: boolean
}