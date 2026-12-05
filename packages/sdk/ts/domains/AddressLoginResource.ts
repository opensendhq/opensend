import type { AddressLogin } from '@/ts/domains/AddressLogin'

export type AddressLoginResource = {
    object: 'address_login'
    addressId: string
    address: string
    login: AddressLogin | null
    created?: boolean
}