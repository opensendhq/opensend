import type { AddressExpiryAction } from '@/ts/domains/AddressExpiryAction'
import type { AddressGroupPosting } from '@/ts/domains/AddressGroupPosting'
import type { DomainAddressDestination } from '@/ts/domains/DomainAddressDestination'

export type DomainAddressResource = {
    object: 'address'
    id: string
    domainId: string
    address: string
    localPart: string
    label: string | null
    photoUrl: string | null
    enabled: boolean
    destination: DomainAddressDestination
    webhookId: string | null
    tapWebhookIds: Array<string>
    keepOriginal: boolean
    expiresAt: string | null
    onExpiry: AddressExpiryAction
    expiredAt: string | null
    groupPosting: AddressGroupPosting
    groupKeepCopy: boolean
    lastReceivedAt: string | null
    createdAt: string
    updatedAt: string
}