import type { AddressRouteAction } from '@/ts/domains/AddressRouteAction'

export type AddressRoutePatch = {
    pattern?: string
    action?: AddressRouteAction
    targetAddressId?: string | null
    forwardTo?: string | null
    webhookId?: string | null
    rewriteDomainId?: string | null
    priority?: number
    enabled?: boolean
    description?: string | null
}