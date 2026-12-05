import type { AddressReceivingLimits } from '@/ts/domains/AddressReceivingLimits'
import type { AddressSendingLimits } from '@/ts/domains/AddressSendingLimits'

export type AddressLimitsPatch = {
    sending?: Partial<AddressSendingLimits>
    receiving?: Partial<AddressReceivingLimits>
}