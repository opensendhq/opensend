import type { AddressForwardStatus } from '@/ts/domains/AddressForwardStatus'
import type { DomainAddressDestination } from '@/ts/domains/DomainAddressDestination'

export type AddressForwardChangeResource = {
    object: 'address_forward'
    id: string
    addressId: string
    email: string
    enabled: boolean
    status: AddressForwardStatus
    destination: DomainAddressDestination
}