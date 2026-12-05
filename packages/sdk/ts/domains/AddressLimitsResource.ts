import type { AddressLimitsResets } from '@/ts/domains/AddressLimitsResets'
import type { AddressLimitsUsage } from '@/ts/domains/AddressLimitsUsage'
import type { AddressReceivingLimits } from '@/ts/domains/AddressReceivingLimits'
import type { AddressSendingLimits } from '@/ts/domains/AddressSendingLimits'

export type AddressLimitsResource = {
    object: 'address_limits'
    addressId: string
    address: string
    sending: AddressSendingLimits
    receiving: AddressReceivingLimits
    usage: AddressLimitsUsage
    resets: AddressLimitsResets
    updatedAt: string | null
}