import type { DomainAddressDestination } from '@/ts/domains/DomainAddressDestination'

export type AddressRouteTarget = {
    kind: DomainAddressDestination
    addressId: string | null
    address: string
    forwardTo: string | null
    forwards: Array<string>
    webhookId: string | null
}