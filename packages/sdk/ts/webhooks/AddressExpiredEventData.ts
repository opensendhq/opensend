import type { AddressExpiryAction } from '@/ts/domains/AddressExpiryAction'

export type AddressExpiredEventData = {
    addressId: string
    address: string
    domainId: string
    expiredAt: string
    action: AddressExpiryAction
}