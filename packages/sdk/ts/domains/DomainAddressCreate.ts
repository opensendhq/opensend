import type { AddressExpiryAction } from '@/ts/domains/AddressExpiryAction'
import type { AddressGroupPosting } from '@/ts/domains/AddressGroupPosting'
import type { DomainAddressDestination } from '@/ts/domains/DomainAddressDestination'

export type DomainAddressCreate = {
    localPart: string
    label?: string | null
    keepOriginal?: boolean
    destination?: DomainAddressDestination
    webhookId?: string
    tapWebhookIds?: Array<string> | null
    expiresAt?: string | null
    onExpiry?: AddressExpiryAction
    groupPosting?: AddressGroupPosting
    groupKeepCopy?: boolean
}