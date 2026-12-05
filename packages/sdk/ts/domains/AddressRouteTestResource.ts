import type { AddressRouteResource } from '@/ts/domains/AddressRouteResource'
import type { AddressRouteTarget } from '@/ts/domains/AddressRouteTarget'
import type { AddressRouteTestStep } from '@/ts/domains/AddressRouteTestStep'

export type AddressRouteTestResource = {
    object: 'address_route_test'
    address: string
    step: AddressRouteTestStep
    route: AddressRouteResource | null
    target: AddressRouteTarget | null
    reason: string | null
}