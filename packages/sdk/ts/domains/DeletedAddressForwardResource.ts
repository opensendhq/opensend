import type { DomainAddressDestination } from '@/ts/domains/DomainAddressDestination'

export type DeletedAddressForwardResource = {
    object: 'address_forward'
    id: string
    addressId: string
    email: string
    deleted: true
    destination: DomainAddressDestination
}