import type { AddressForwardConsentStatus } from '@/ts/domains/AddressForwardConsentStatus'

export type AddressForwardConsentResource = {
    object: 'address_forward_consent'
    id: string
    addressId: string
    email: string
    status: AddressForwardConsentStatus
}