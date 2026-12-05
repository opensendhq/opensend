import type { AddressForwardResource } from '@/ts/domains/AddressForwardResource'
import type { DomainAddressDestination } from '@/ts/domains/DomainAddressDestination'

export type AddressForwardListResource = {
    object: 'list'
    address: string
    destination: DomainAddressDestination
    max: number
    data: Array<AddressForwardResource>
}