import type { AddressResource } from '@/ts/addresses/AddressResource'
import type { SendableDomainResource } from '@/ts/addresses/SendableDomainResource'

export type AddressBookResource = {
    unrestricted: boolean
    addresses: Array<AddressResource>
    domains: Array<SendableDomainResource>
}