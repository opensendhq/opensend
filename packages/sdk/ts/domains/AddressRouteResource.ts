import type { AddressForwardStatus } from '@/ts/domains/AddressForwardStatus'
import type { AddressRouteAction } from '@/ts/domains/AddressRouteAction'
import type { AddressRouteInactiveReason } from '@/ts/domains/AddressRouteInactiveReason'

export type AddressRouteResource = {
    object: 'address_route'
    id: string
    domainId: string
    domain: string
    pattern: string
    action: AddressRouteAction
    priority: number
    enabled: boolean
    active: boolean
    inactiveReason: AddressRouteInactiveReason | null
    description: string | null
    targetAddressId: string | null
    targetAddress: string | null
    forwardTo: string | null
    forwardStatus: AddressForwardStatus | null
    forwardConfirmedAt: string | null
    forwardAskedAt: string | null
    webhookId: string | null
    rewriteDomainId: string | null
    rewriteDomain: string | null
    createdBy: string | null
    createdAt: string
    updatedAt: string
}